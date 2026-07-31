const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const {User} = require('../Model/User');

// signup controller
const register = async(req,res)=>{
    try{
         let {name,email,password} = req.body;
         if(!name || !email || !password){
            return res,status(400).json({
                message:"All fields are required"
            })
        }
        
        // check user is already exist
        const existingUser = await User.findOne({email});
        if(existingUser){
            return res.status(400).json({
                message:"User already registered"
            })
        }

        // hash password
        const hashedpassword = bcrypt.hashSync(password,10);

        // token
        const token = jwt.sign({email},process.env.SECRET_KEY,{expiresIn:'365d'})

        // creating data in database
        await User.create({
            name,
            email,
            password:hashedpassword,
            token,
            role:'user'
        })

        return res.status(200).json({
            message:"User register Successfully"
        })

    }catch(error){
       return res.status(500).json({
        message:"Server error",
        error:error.message
       })
    }
}

// login controller
const login = async(req,res)=>{
    try{
        let {email,password} = req.body;
        if(!email || !password){
            return res.status(400).json({
                message:"All fields are required"
            })
        }
        const user = await User.findOne({email});
        if(!user){
            return res.status(400).json({
                message:"User found.Please register first"
            })
        }

        //  compair password
        const isMatch = bcrypt.compareSync(password,user.password)
        if(!isMatch){
            return res.status(400).json({
                message:"Invalid password"
            })
        }
        // return user info ->frontend
        return res.status(200).json({
        message:"user login successfully",
        id:user._id,
        name:user.name,
        email:user.email,
        role:user.role,
        token:user.token
        })
    
    }catch(error){
        return res.status(500).json({
            message:"Server error",
            error:error.message
        })
    }
}


module.exports = {register,login}