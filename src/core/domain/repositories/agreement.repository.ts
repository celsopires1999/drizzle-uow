import { Agreement } from "../entities/agreement"

export interface AgreementRepository {
    findById(agreementId: string): Promise<any | null>
    insert(agreement: Agreement): Promise<string>
}
