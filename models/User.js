import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
    userName: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: Number,
        default: 2,
    },
    is_active: {
        type: Boolean,
        default: true,
    },
    email: {
        type: String,
        required: true
    },
    rememberMe: {
        type: Boolean
    }
});

let User = mongoose.models.user || mongoose.model('user', userSchema)
export default User
