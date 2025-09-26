/// <reference types="cypress" />

declare global {
  namespace Cypress {
    interface Chainable {
      login(email: string, password: string): Chainable<void>
      dataCy(value: string): Chainable<JQuery<HTMLElement>>
      uploadFile(selector: string, fileName: string, fileType?: string): Chainable<JQuery<HTMLElement>>
    }
  }
}

export {}