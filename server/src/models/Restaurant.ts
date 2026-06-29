import mongoose, { Schema, Document, Types } from 'mongoose';


export interface IRestaurant extends Document {

    _id: Types.ObjectId;

    name:string;

    slug:string;

    description?:string;

    location?:string;


    logo?:{
        url:string;
        public_id:string;
    };


    owner:Types.ObjectId;


    subscription:{
        plan:
        'free' |
        'basic' |
        'pro' |
        'enterprise';

        status:
        'active' |
        'expired' |
        'cancelled';

        expiresAt?:Date;
    };


    isActive:boolean;


    createdAt:Date;
    updatedAt:Date;

}



const restaurantSchema =
new Schema<IRestaurant>(

{

name:{
type:String,
required:true,
trim:true,
unique:true
},

slug:{
type:String,
required:true,
unique:true,
lowercase:true,
trim:true
},

description:{
type:String,
maxlength:500
},

location:String,

logo:{

url:{
type:String,
default:''
},
public_id:{
type:String,
default:''
}
},

owner:{
type:Schema.Types.ObjectId,
ref:'ResturentUser',
required:true
},

subscription:{
plan:{
type:String,
enum:[
'free',
'basic',
'pro',
'enterprise'
],
default:'free'
},
status:{
type:String,
enum:[
'active',
'expired',
'cancelled'
],
default:'active'
},
expiresAt:Date
},
isActive:{
type:Boolean,
default:true
}
},

{
timestamps:true
});

restaurantSchema.index({
 owner:1,
 isActive:1
});

restaurantSchema.index({
slug:1
});

const RestaurantModel =
mongoose.model<IRestaurant>(
'Restaurant',
restaurantSchema
);


export default RestaurantModel;