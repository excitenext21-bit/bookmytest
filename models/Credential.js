import mongoose from 'mongoose'

const CredentialSchema = new mongoose.Schema({
    userName: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    
});

let Credential = mongoose.models.credential || mongoose.model('credential', CredentialSchema)
export default Credential
