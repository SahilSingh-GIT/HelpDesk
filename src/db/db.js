import mongoose from "mongoose";

const connectDB = async ()=>
{
    try
    {
        await mongoose.connect(process.env.URI);
        console.log("MongoDB Connected");
    }
    catch(error)
    {
        console.error("Error Occured", error);
        process.exit(1);
    }
}

export default connectDB;