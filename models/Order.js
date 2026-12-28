import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema({
    OrderId: {
        type: String
    },
    Id: {
        type: String
    },
    Address: {
        type: String,
        required: true
    },
    Pincode: {
        type: Number
    },
    Mobile: {
        type: Number,
        required: true
    },
    Email: {
        type: String,
    },
    OrderBy: {
        type: String,
    },
    ApptDate: {
        type: Date,
    },
    ApptTime: {
        type: String,
    },
    PackageName: {
        type: String,
    },
    Price: {
        type: Number,
    },
    ReportStatus: {
        type: String,
    },
    CustomerName: {
        type: [String],
    },
    Gender: {
        type: [String],
        default: null,
    },
    Age: {
        type: [String],
    },
    Remark: {
        type: String,
    },
    Rate: {
        type: Number,
    },
    Margin: {
        type: Number,
    },
    PayType: {
        type: String,
    },
    Product: {
        type: String,
    },
    ReportCode: {
        type: String,
    },
    BenCount: {
        type: Number,
    },
    optionalTestName: {
        type: [String],
        default: null,
    }
},
    { timestamps: true });

const Order = mongoose.models.order || mongoose.model('order', orderSchema)
export default Order
