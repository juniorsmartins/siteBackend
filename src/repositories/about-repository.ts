import { type AboutInputData, type AboutOutputData, AboutModel } from "../schemas/about-schema.ts";

export interface IAboutRepository {
    create(about: AboutInputData): Promise<AboutOutputData>;
    findBySlug(slug: string): Promise<AboutOutputData | null>;
}

export const aboutRepository = {

    // ---------------------------------------------------------------------
    // CRUD
    // ---------------------------------------------------------------------

    async create(about: AboutInputData): Promise<AboutOutputData> {
        const created = await AboutModel.create(about);
        return created.toObject() as AboutOutputData;
    },

    async findBySlug(slug: string): Promise<AboutOutputData | null> {
        return await AboutModel.findOne({ slug })
            .maxTimeMS(10000)
            .lean<AboutOutputData>();
    }
}