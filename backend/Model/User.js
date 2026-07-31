const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim:true
    },
    email:{
        type:String,
        required:true,
        trim:true
    },
    password:{
        type:String,
        required:true,
        trim:true,
        minlength:6
    }, token:{
       type:String,
        required:true 
    },
    role:{
        type:String,
        default:'user'
    },
    cart:{
        type:mongoose.Schema.ObjectId,
        ref:'Cart'
    }
})


const User = mongoose.model('User',userSchema);
module.exports ={User}