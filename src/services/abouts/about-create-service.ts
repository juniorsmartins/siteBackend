import type { AboutInputData, AboutOutputData } from "../../ias/langgraph/about-schema.ts";
import type { IAboutRepository } from "../../ias/langgraph/about-repository.ts";

export interface IAboutCreateService {
    create(about: AboutInputData): Promise<AboutOutputData>;
}
    
export class AboutCreateService implements IAboutCreateService {

    private aboutRepository: IAboutRepository;

    constructor(aboutRepository: IAboutRepository) {
        this.aboutRepository = aboutRepository;
    }
    
    public async create(about: AboutInputData): Promise<AboutOutputData> {

        const createdAbout = await this.aboutRepository.create(about);
        return createdAbout;
    }
}