// Load TensorFlow native bindings for better performance
const tf = require('@tensorflow/tfjs-node');
const faceapi = require('@vladmandic/face-api');
const canvas = require('canvas');
const Employee = require('../models/Employee');
const fs = require('fs');
const path = require('path');

const { Canvas, Image, ImageData } = canvas;
faceapi.env.monkeyPatch({ Canvas, Image, ImageData });

class FaceService {
  constructor() {
    this.modelsLoaded = false;
    this.modelPath = path.join(__dirname, '../face-api-models');
  }

  async loadModels() {
    if (this.modelsLoaded) return;

    try {
      console.log('Loading face-api models...');

      // Create models directory if it doesn't exist
      if (!fs.existsSync(this.modelPath)) {
        fs.mkdirSync(this.modelPath, { recursive: true });
        console.log('Models directory created. Please add face-api models to:', this.modelPath);
        console.log('Required models: ssd_mobilenetv1.model-*.json, face_landmark_68_model-*.json, face_recognition_model-*.json');
      }

      // Load models
      await faceapi.nets.ssdMobilenetv1.loadFromDisk(this.modelPath);
      await faceapi.nets.faceLandmark68Net.loadFromDisk(this.modelPath);
      await faceapi.nets.faceRecognitionNet.loadFromDisk(this.modelPath);

      this.modelsLoaded = true;
      console.log('Face-api models loaded successfully');
    } catch (error) {
      console.error('Error loading face-api models:', error.message);
      throw new Error('Failed to load face recognition models');
    }
  }

  async detectFace(imageBuffer) {
    await this.loadModels();

    // Decode image
    const img = await canvas.loadImage(imageBuffer);

    // Detect faces with landmarks and descriptors
    const detections = await faceapi
      .detectAllFaces(img)
      .withFaceLandmarks()
      .withFaceDescriptors();

    return detections;
  }

  async compareFace(imageBuffer) {
    try {
      await this.loadModels();

      const detections = await this.detectFace(imageBuffer);

      if (detections.length === 0) {
        return {
          success: false,
          status: 'no_face',
          message: 'No face detected in the image'
        };
      }

      if (detections.length > 1) {
        return {
          success: false,
          status: 'multiple_faces',
          message: 'Multiple faces detected. Please capture with only one face.'
        };
      }

      // Get the face descriptor
      const faceDescriptor = detections[0].descriptor;

      // Get all employees from database
      const employees = await Employee.find({ isActive: true });

      if (employees.length === 0) {
        return {
          success: false,
          status: 'no_match',
          message: 'No registered employees found in the system'
        };
      }

      // Find best match
      let bestMatch = null;
      let bestDistance = Infinity;
      const threshold = 0.6;

      for (const employee of employees) {
        if (employee.faceDescriptor && employee.faceDescriptor.length > 0) {
          const storedDescriptor = new Float32Array(employee.faceDescriptor);
          const distance = faceapi.euclideanDistance(faceDescriptor, storedDescriptor);

          if (distance < bestDistance) {
            bestDistance = distance;
            bestMatch = employee;
          }
        }
      }

      if (bestMatch && bestDistance < threshold) {
        const confidence = Math.max(0, Math.min(100, (1 - bestDistance) * 100));
        return {
          success: true,
          status: 'success',
          employee: {
            id: bestMatch._id,
            employeeId: bestMatch.employeeId,
            name: bestMatch.name,
            email: bestMatch.email,
            department: bestMatch.department,
            position: bestMatch.position
          },
          confidence: confidence.toFixed(2),
          distance: bestDistance.toFixed(4)
        };
      }

      return {
        success: false,
        status: 'no_match',
        message: 'Face not recognized. Please try again or register your face.'
      };
    } catch (error) {
      console.error('Error in face comparison:', error);
      return {
        success: false,
        status: 'error',
        message: error.message || 'Error processing face recognition'
      };
    }
  }

  async registerEmployee(employeeData, imageBuffer) {
    try {
      await this.loadModels();

      const detections = await this.detectFace(imageBuffer);

      if (detections.length === 0) {
        return {
          success: false,
          message: 'No face detected in the image. Please provide a clear photo.'
        };
      }

      if (detections.length > 1) {
        return {
          success: false,
          message: 'Multiple faces detected. Please provide a photo with only one face.'
        };
      }

      const faceDescriptor = Array.from(detections[0].descriptor);

      // Save image
      const filename = `${employeeData.employeeId}-${Date.now()}.jpg`;
      const imagePath = path.join(__dirname, '../faces', employeeData.employeeId);

      if (!fs.existsSync(imagePath)) {
        fs.mkdirSync(imagePath, { recursive: true });
      }

      const fullImagePath = path.join(imagePath, filename);
      fs.writeFileSync(fullImagePath, imageBuffer);

      // Create employee
      const employee = await Employee.create({
        ...employeeData,
        faceImage: `/faces/${employeeData.employeeId}/${filename}`,
        faceDescriptor
      });

      return {
        success: true,
        employee: {
          id: employee._id,
          employeeId: employee.employeeId,
          name: employee.name,
          email: employee.email,
          department: employee.department,
          position: employee.position
        }
      };
    } catch (error) {
      if (error.code === 11000) {
        return {
          success: false,
          message: 'Employee ID already exists'
        };
      }
      return {
        success: false,
        message: error.message || 'Error registering employee'
      };
    }
  }

  async updateEmployeeFace(employeeId, imageBuffer) {
    try {
      await this.loadModels();

      const detections = await this.detectFace(imageBuffer);

      if (detections.length === 0) {
        return {
          success: false,
          message: 'No face detected in the image'
        };
      }

      if (detections.length > 1) {
        return {
          success: false,
          message: 'Multiple faces detected'
        };
      }

      const faceDescriptor = Array.from(detections[0].descriptor);
      const employee = await Employee.findOne({ employeeId });

      if (!employee) {
        return {
          success: false,
          message: 'Employee not found'
        };
      }

      // Save new image
      const filename = `${employeeId}-${Date.now()}.jpg`;
      const imagePath = path.join(__dirname, '../faces', employeeId);

      if (!fs.existsSync(imagePath)) {
        fs.mkdirSync(imagePath, { recursive: true });
      }

      const fullImagePath = path.join(imagePath, filename);
      fs.writeFileSync(fullImagePath, imageBuffer);

      employee.faceDescriptor = faceDescriptor;
      employee.faceImage = `/faces/${employeeId}/${filename}`;
      await employee.save();

      return {
        success: true,
        employee: {
          id: employee._id,
          employeeId: employee.employeeId,
          name: employee.name,
          email: employee.email,
          department: employee.department,
          position: employee.position
        }
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }
}

module.exports = new FaceService();
