const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [1, 'Name cannot be empty']
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true,
    minlength: [1, 'Address cannot be empty']
  },
  position: {
    type: String,
    required: [true, 'Position is required'],
    trim: true,
    minlength: [1, 'Position cannot be empty']
  },
  salary: {
    type: Number,
    required: [true, 'Salary is required'],
    min: [0, 'Salary cannot be negative'],
    validate: {
      validator: function(value) {
        return value >= 0;
      },
      message: 'Salary must be a positive number'
    }
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
});

// Pre-save middleware to update the updated_at field
employeeSchema.pre('save', function(next) {
  this.updated_at = Date.now();
  next();
});

// Pre-update middleware to update the updated_at field
employeeSchema.pre(['findOneAndUpdate', 'updateOne', 'updateMany'], function(next) {
  this.set({ updated_at: Date.now() });
  next();
});

module.exports = mongoose.model('Employee', employeeSchema);