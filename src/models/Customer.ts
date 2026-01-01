import mongoose, { Schema, Document } from 'mongoose';

export interface ICustomer extends Document {
  name: string;
  phoneNumber: string;
  tableNumber: number;
  currentOrderId?: mongoose.Types.ObjectId;
  orderHistory: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const CustomerSchema: Schema = new Schema({
  name: {
    type: String,
    required: true,
  },
  phoneNumber: {
    type: String,
    required: true,
  },
  tableNumber: {
    type: Number,
    required: true,
  },
  currentOrderId: {
    type: Schema.Types.ObjectId,
    ref: 'Order',
  },
  orderHistory: [{
    type: Schema.Types.ObjectId,
    ref: 'Order',
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Compound index for finding customer by name and phone
CustomerSchema.index({ name: 1, phoneNumber: 1 });

export default mongoose.models.Customer || mongoose.model<ICustomer>('Customer', CustomerSchema);
