import { ValidationError } from "@/core/domain/validators/validation.error"
import { v4 as uuidv4 } from "uuid"

export type ServiceConstructorProps = {
    serviceId: string
    agreementId: string
    name: string
    description: string
    runAmount: string
    chgAmount: string
}

export type ServiceCreateCommand = Omit<ServiceConstructorProps, "serviceId">

export class Service {
    serviceId: string
    agreementId: string
    name: string
    description: string
    runAmount: string
    chgAmount: string

    constructor(props: ServiceConstructorProps) {
        this.serviceId = props.serviceId
        this.agreementId = props.agreementId.trim()
        this.name = props.name.trim()
        this.description = props.description.trim()
        this.runAmount = props.runAmount
        this.chgAmount = props.chgAmount
    }

    static create(props: ServiceCreateCommand) {
        return new Service({
            ...props,
            serviceId: uuidv4(),
        })
    }

    changeName(name: string) {
        this.name = name.trim()
    }

    changeDescription(description: string) {
        this.description = description.trim()
    }

    changeRunAmount(runAmount: string) {
        this.runAmount = runAmount
    }

    changeChgAmount(chgAmount: string) {
        this.chgAmount = chgAmount
    }
}
