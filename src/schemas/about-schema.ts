import mongoose from "mongoose";

const historyItemSchema = new mongoose.Schema(
    {
        year: { type: Number, min: 1000, max: 9999, required: true },
        event: { type: String, required: true, trim: true }
    },
    { _id: false }
);

const teamMemberSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        job_title: { type: String, required: true, trim: true }
    },
    { _id: false }
);

const aboutSchema = new mongoose.Schema(
    {
        slug: { type: String, required: true, trim: true, unique: true, index: true },
        marketing: {
            url: { type: String, required: true, trim: true },
            name: { type: String, required: true, trim: true },
            slogan: { type: String, required: true, trim: true },
            mission: { type: String, required: true, trim: true },
        },
        team: { type: [teamMemberSchema], default: [] },
        history: { type: [historyItemSchema], default: [] },
        policy: {
            editorial: { type: String, required: true, trim: true },
            corrections: { type: String, required: true, trim: true },
            privacy: { type: String, required: true, trim: true }
        },
        contact: {
            email: { type: String, required: true, trim: true, lowercase: true },
            whatsapp: { type: String, required: false, trim: true }
        },
        location: {
            address: { type: String, required: false, trim: true },
            city: { type: String, required: true, trim: true },
            state: { type: String, required: true, trim: true },
            zip_code: { type: String, required: false, trim: true }
        },
        business_hours: { type: String, required: true, trim: true }
    },
    { timestamps: true }
);

export type AboutSchemaType = mongoose.InferSchemaType<typeof aboutSchema>;
export type AboutInputData = Omit<AboutSchemaType, "createdAt" | "updatedAt">;
export type AboutOutputData = Omit<AboutSchemaType, "createdAt" | "updatedAt">;

const AboutModel = mongoose.model("About", aboutSchema);
export { AboutModel };