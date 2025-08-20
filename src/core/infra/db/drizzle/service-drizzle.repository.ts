import { Service } from "@/core/domain/entities/service"
import { ServiceRepository } from "@/core/domain/repositories/service.repository"
import { DB } from "@/db"
import { services } from "@/db/schema"

export class ServiceDrizzleRepository implements ServiceRepository {
    constructor(private readonly db: DB) {}

    async findById(serviceId: string): Promise<Service | null> {
        const model = await this.db.query.services.findFirst({
            where: (service, { eq }) => eq(service.serviceId, serviceId),
        })

        return model ? new Service(model) : null
    }

    async findManyByAgreementId(agreementId: string): Promise<Service[]> {
        const models = await this.db.query.services.findMany({
            where: (service, { eq }) => eq(service.agreementId, agreementId),
        })

        return models.map((model) => new Service(model))
    }

    async insert(service: Service): Promise<string> {
        const [newService] = await this.db
            .insert(services)
            .values(service)
            .returning({ insertedId: services.serviceId })
        return newService.insertedId
    }
}
