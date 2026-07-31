const {Product} = require('../Model/Product');
const {User}  = require('../Model/User');

// 1. get all products (public — dashboard)
const getAllProducts = async(req,res)=>{
    try{
        const products = await Product.find();
        return res.status(200).json({ message:"Product fetched Successfully", products })
    }catch(error){
        return res.status(500).json({ message:"Server error", error:error.message })
    }
}

// 2. only the logged-in user's own products
const getMyProducts = async(req,res)=>{
    try{
        const user = await User.findOne({email:req.user.email});
        if(!user){ return res.status(404).json({ message:"User not found" }) }

        const products = await Product.find({user:user._id})
        return res.status(200).json({ message:"My products fetched Successfully", products })
    }catch(error){
        return res.status(500).json({ message: "Server error", error:error.message })
    }
}

// 3. single product by id
const getProductById = async(req,res)=>{
    try{
        let {id} = req.params;
        const product = await Product.findById(id);
        if(!product){ return res.status(404).json({ message:"Product not found" }) }
        return res.status(200).json({ message:"Product found", product })
    }catch(error){
        return res.status(500).json({ message:"Server error", error:error.message })
    }
}

// 4. add a new product
const addProduct = async(req,res)=>{
    try{
        let{name,price,image,brand,stock,description}= req.body;
        if(!name || !price || !description || !image){
            return res.status(400).json({ message:"Fields are missing" })
        }
        let user = await User.findOne({email:req.user.email});

        const product = await Product.create({
            name, image, stock, brand, price, description,
            user:user._id
        })
        return res.status(201).json({ message:"Product created successfully", product })
    }catch(error){
        return res.status(500).json({ message:"Server Error", error:error.message })
    }
}

// 5. update product — owner only
const updateProduct = async(req,res)=>{
    try{
        let {id} = req.params;
        let{name,price,description,image,brand,stock} = req.body;

        let product = await Product.findById(id);
        if(!product){ return res.status(404).json({ message:"Product not found" }) }

        const user = await User.findOne({email:req.user.email});
        if(!user){ return res.status(404).json({ message:"User not found" }) }

        // ownership check — only the creator can update
        if(!product.user || product.user.toString() !== user._id.toString()){
            return res.status(403).json({ message:"Forbidden: You are not own this product" })
        }

        // only overwrite fields that were actually sent
        product.name = name !== undefined ? name : product.name;
        product.description = description !== undefined ? description : product.description;
        product.image = image !== undefined ? image : product.image
        product.price = price !== undefined ? price : product.price
        product.stock = stock !== undefined ? stock : product.stock
        product.brand = brand !== undefined ? brand : product.brand

        await product.save();
        return res.status(200).json({ message : "Product updated successfully", product })
    }catch(error){
        return res.status(500).json({ message:"Server Error", error:error.message })
    }
}

// 6. delete product — owner only
const deleteProduct = async(req,res)=>{
    try{
        const {id} = req.params;
        const product = await Product.findById(id);
        if(!product){ return res.status(404).json({ message:"Product not found" }) }

        const user = await User.findOne({email:req.user.email})
        if(!user){ return res.status(404).json({ message:"user not found" }) }

        // ownership check
        if(!product.user || product.user.toString() !== user._id.toString()){
            return res.status(403).json({ message:"Forbidden: you dont own this product" })
        }

        await Product.findByIdAndDelete(id);
        return res.status(200).json({ message:"Product deleted successfully" })
    }catch(error){
        return res.status(500).json({ message:"Server Error", error:error.message })
    }
}

// 7. toggle like / unlike
const toggleLikeProduct = async(req,res)=>{
    try{
        const {id} = req.params;
        const product = await Product.findById(id);
        if(!product){ return res.status(404).json({ message:"Product not found" }) }

        const user = await User.findOne({email:req.user.email})
        if(!user){ return res.status(404).json({ message:"user not found" }) }

        if(!product.likes){ product.likes = []; }

        // has this user already liked it?
        const index = product.likes.findIndex((id)=>{
            return id.toString() === user._id.toString()
        })

        if(index === -1){
            product.likes.push(user._id);   // like
        }else{
            product.likes.splice(index,1)   // unlike
        }
        await product.save();
        return res.status(200).json({ message:"Product like status toggled successfully", product })
    }catch(error){
        return res.status(500).json({ message:"Server Error", error:error.message })
    }
}

// 8. wishlist — products this user liked
const getwishlistProducts = async(req,res)=>{
    try{
        const user = await User.findOne({email:req.user.email});
        if(!user){ return res.status(404).json({ message:"User not found" }) }

        const products = await Product.find({likes:user._id});
        return res.status(200).json({ message:"wishlist fetched successfully", products })
    }catch(error){
        return res.status(500).json({ message:"Server Error", error:error.message })
    }
}

module.exports = {getAllProducts, getMyProducts, getProductById,
                  addProduct, updateProduct, deleteProduct,
                  toggleLikeProduct, getwishlistProducts }