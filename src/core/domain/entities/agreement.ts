import { v4 as uuidv4 } from "uuid"

export type AgreementConstructorProps = {
    agreementId: string
    year: number
    code: string
    name: string
    description: string
}

export type AgreementCreateCommand = Omit<
    AgreementConstructorProps,
    "agreementId"
>

export class Agreement {
    agreementId: string
    year: number
    code: string
    name: string
    description: string

    constructor(props: AgreementConstructorProps) {
        this.agreementId = props.agreementId
        this.year = props.year
        this.code = props.code.trim()
        this.name = props.name.trim()
        this.description = props.description.trim()
    }

    static create(props: AgreementCreateCommand) {
        return new Agreement({
            ...props,
            agreementId: uuidv4(),
        })
    }

    changeName(name: string) {
        this.name = name.trim()
    }

    changeDescription(description: string) {
        this.description = description.trim()
    }

    changeCode(code: string) {
        this.code = code.trim()
    }

    changeYear(year: number) {
        this.year = year
    }
}
