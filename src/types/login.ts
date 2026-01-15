export interface LoginResponse {
    status: number
    message: string
    data: Data
}

export interface Data {
    token: string
    user: User
}

export interface User {
    id: string
    email: string
    userType: number
    mobileNo: any
    verified: boolean
    source: any
    createdAt: string
    updatedAt: string
    deletedAt: any
    vendorId: any
    accountId: string
    account: Account
    vendor: any
}

export interface Account {
    id: string
    firstName: string
    lastName: string
    companyName: any
    businessEmail: any
    mobileNo: any
    officePhone: any
    termsAndCondition: any
    drivingLicence: any
    age: any
    occupation: any
    businessType: any
    isEmailSnoozed: boolean
    fbiid: string
    createdAt: string
    updatedAt: string
    deletedAt: any
    organizationId: string
    organization: Organization
}

export interface Organization {
    id: string
    firstName: string
    lastName: string
    companyName: string
    domainName: string
    companyDomain: any
    contractStartDate: any
    contractEndDate: any
    registrationNo: string
    vatNo: any
    taxId: any
    termAndConditions: any
    active: any
    blocked: any
    allowInvoicing: boolean
    address: any
    discountPercentage: number
    email: string
    mobileNo: string
    gstnNo: any
    country: string
    countryCode: string
    city: string
    organizationType: any
    currency: any
    invoiceDueDate: number
    logoUrl: string
    paypalId: string
    paypalEmail: string
    accountNumber: any
    accountHolderName: any
    iban: any
    ifsc: any
    swift: any
    offerWebhook: string
    bookingStateWebhook: string
    driverAssignmentWebhook: string
    logoConcent: boolean
    createdAt: string
    updatedAt: string
    orgCreditProfile: OrgCreditProfile
}

export interface OrgCreditProfile {
    id: string
    creditLimit: number
    walletBalance: number
    invoiceRefund: any
    createdAt: string
    updatedAt: string
    organizationId: string
}
