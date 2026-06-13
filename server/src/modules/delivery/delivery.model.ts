import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IDeliveryLocation {
    latitude: number;
    longitude: number;
    timestamp: Date;
    accuracy?: number; // meters
}

export interface IDeliveryTracking extends Document {
    _id: Types.ObjectId;
    orderId: Types.ObjectId;
    branchId: Types.ObjectId;
    driverId: Types.ObjectId;
    customerUserId?: Types.ObjectId;
    
    // Route & Location
    locations: IDeliveryLocation[];
    currentLocation?: {
        latitude: number;
        longitude: number;
        lastUpdated: Date;
    };
    pickupLocation: {
        latitude: number;
        longitude: number;
    };
    deliveryLocation: {
        latitude: number;
        longitude: number;
        address: string;
    };
    
    // Status & Timing
    status: 'assigned' | 'picked_up' | 'in_transit' | 'arrived' | 'delivered' | 'failed';
    assignedAt: Date;
    pickedUpAt?: Date;
    arrivedAt?: Date;
    deliveredAt?: Date;
    
    // Metrics
    estimatedDistance: number; // km
    actualDistance: number; // km
    estimatedDuration: number; // minutes
    actualDuration?: number; // minutes
    estimatedArrival: Date;
    actualArrival?: Date;
    
    // Delivery Proof
    otp: string; // One-time password for verification
    otpVerified: boolean;
    otpVerifiedAt?: Date;
    verifiedBy?: string; // Customer name/signature
    
    // Quality metrics
    onTime: boolean; // Arrived before estimatedArrival
    rating?: number; // Customer rating 1-5
    feedback?: string;
    
    // Failure handling
    deliveryFailureReason?: string;
    deliveryAttempts: number;
    lastAttemptAt?: Date;
    
    createdAt: Date;
    updatedAt: Date;

    // Methods
    updateLocation(latitude: number, longitude: number, accuracy?: number): Promise<void>;
    verifyOTP(otp: string, customerName: string): Promise<boolean>;
    calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number;
}

const deliveryLocationSchema = new Schema<IDeliveryLocation>(
    {
        latitude: { type: Number, required: true },
        longitude: { type: Number, required: true },
        timestamp: { type: Date, default: Date.now },
        accuracy: { type: Number, default: 0 }, // GPS accuracy in meters
    },
    { _id: false }
);

const deliveryTrackingSchema = new Schema<IDeliveryTracking>(
    {
        orderId: {
            type: Schema.Types.ObjectId,
            ref: 'ResturentOrder',
            required: [true, 'Order ID is required'],
            index: true,
        },
        branchId: {
            type: Schema.Types.ObjectId,
            ref: 'Branch',
            required: [true, 'Branch ID is required'],
        },
        driverId: {
            type: Schema.Types.ObjectId,
            ref: 'ResturentUser',
            required: [true, 'Driver ID is required'],
            index: true,
        },
        customerUserId: {
            type: Schema.Types.ObjectId,
            ref: 'ResturentUser',
            sparse: true,
        },

        // Route & Location
        locations: {
            type: [deliveryLocationSchema],
            default: [],
        },
        currentLocation: {
            latitude: { type: Number },
            longitude: { type: Number },
            lastUpdated: { type: Date },
        },
        pickupLocation: {
            latitude: { type: Number, required: true },
            longitude: { type: Number, required: true },
        },
        deliveryLocation: {
            latitude: { type: Number, required: true },
            longitude: { type: Number, required: true },
            address: { type: String, required: true },
        },

        // Status & Timing
        status: {
            type: String,
            enum: ['assigned', 'picked_up', 'in_transit', 'arrived', 'delivered', 'failed'],
            default: 'assigned',
            index: true,
        },
        assignedAt: {
            type: Date,
            default: Date.now,
        },
        pickedUpAt: Date,
        arrivedAt: Date,
        deliveredAt: Date,

        // Metrics
        estimatedDistance: {
            type: Number,
            default: 0, // km
        },
        actualDistance: {
            type: Number,
            default: 0, // km
        },
        estimatedDuration: {
            type: Number,
            default: 30, // minutes
        },
        actualDuration: Number, // minutes
        estimatedArrival: {
            type: Date,
            required: true,
        },
        actualArrival: Date,

        // Delivery Proof
        otp: {
            type: String,
            required: true,
            select: false, // Don't return by default (security)
        },
        otpVerified: {
            type: Boolean,
            default: false,
            index: true,
        },
        otpVerifiedAt: Date,
        verifiedBy: String,

        // Quality metrics
        onTime: {
            type: Boolean,
            default: true,
        },
        rating: {
            type: Number,
            min: 1,
            max: 5,
            sparse: true,
        },
        feedback: {
            type: String,
            maxlength: [500, 'Feedback cannot exceed 500 characters'],
        },

        // Failure handling
        deliveryFailureReason: String,
        deliveryAttempts: {
            type: Number,
            default: 0,
        },
        lastAttemptAt: Date,
    },
    { timestamps: true }
);

// ─── INDEXES ──────────────────────────────────────────────────────
deliveryTrackingSchema.index({ branchId: 1, status: 1, assignedAt: -1 });
deliveryTrackingSchema.index({ driverId: 1, status: 1 });
deliveryTrackingSchema.index({ orderId: 1 }, { unique: true });
deliveryTrackingSchema.index({ customerUserId: 1, deliveredAt: -1 });
deliveryTrackingSchema.index({ status: 1, estimatedArrival: 1 }); // For ETA queries

// ─── METHODS ──────────────────────────────────────────────────────

/**
 * Calculate distance between two coordinates (Haversine formula)
 */
deliveryTrackingSchema.methods.calculateDistance = function (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
): number {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

/**
 * Update driver location and maintain history
 */
deliveryTrackingSchema.methods.updateLocation = async function (
    latitude: number,
    longitude: number,
    accuracy?: number
): Promise<void> {
    // Add to location history
    this.locations.push({
        latitude,
        longitude,
        timestamp: new Date(),
        accuracy,
    });

    // Update current location
    this.currentLocation = {
        latitude,
        longitude,
        lastUpdated: new Date(),
    };

    // Calculate actual distance traveled
    if (this.locations.length > 1) {
        const prev = this.locations[this.locations.length - 2];
        const distance = this.calculateDistance(
            prev.latitude,
            prev.longitude,
            latitude,
            longitude
        );
        this.actualDistance += distance;
    }

    // Check if arrived at delivery location
    const distanceToDelivery = this.calculateDistance(
        latitude,
        longitude,
        this.deliveryLocation.latitude,
        this.deliveryLocation.longitude
    );

    if (distanceToDelivery < 0.1 && this.status === 'in_transit') { // Within 100 meters
        this.status = 'arrived';
        this.arrivedAt = new Date();
        this.onTime = new Date() <= this.estimatedArrival;
    }

    await this.save();
};

/**
 * Verify OTP for delivery
 */
deliveryTrackingSchema.methods.verifyOTP = async function (otp: string, customerName: string): Promise<boolean> {
    if (this.otpVerified) {
        throw new Error('OTP already verified');
    }

    if (otp !== this.otp) {
        return false;
    }

    this.otpVerified = true;
    this.otpVerifiedAt = new Date();
    this.verifiedBy = customerName;
    this.status = 'delivered';
    this.deliveredAt = new Date();
    this.actualDuration = Math.round(
        (this.deliveredAt.getTime() - this.assignedAt.getTime()) / (1000 * 60)
    );

    await this.save();
    return true;
};

const DeliveryTrackingModel = mongoose.model<IDeliveryTracking>(
    'DeliveryTracking',
    deliveryTrackingSchema
);
export default DeliveryTrackingModel;
