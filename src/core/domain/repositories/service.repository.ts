import { Service } from "../entities/service"

export interface ServiceRepository {
    findById(serviceId: string): Promise<any | null>
    findManyByAgreementId(agreementId: string): Promise<Service[]>
    insert(service: Service): Promise<string>
}
