import mongoose from 'mongoose';
import { loadApplicationModels, verifyApplicationIndexes } from './databaseIndexes';

const connectDb = async (serverSelectionTimeoutMS?: number): Promise<void> => {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        throw new Error('MONGODB_URI is not defined in environment variables');
    }
    // Production indexes are reviewed and provisioned before accepting traffic.
    const production = process.env.NODE_ENV === 'production';
    await mongoose.connect(uri, { autoIndex: !production, autoCreate: !production,
        ...(serverSelectionTimeoutMS !== undefined && { serverSelectionTimeoutMS }) });
    if (production) {
        const topology = await mongoose.connection.db!.admin().command({ hello: 1 });
        if (!topology.setName && topology.msg !== 'isdbgrid') {
            throw new Error('Production requires a transaction-capable MongoDB replica set or sharded cluster.');
        }
        loadApplicationModels();
        await verifyApplicationIndexes();
    }
    console.log('✅  MongoDB Connected Successfully');
};

export default connectDb;
