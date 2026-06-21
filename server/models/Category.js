import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
      unique: true,
      maxlength: 80
    },
    description: {
      type: String,
      maxlength: 300,
      default: ''
    }
  },
  { timestamps: true }
);

export default mongoose.model('Category', categorySchema);
