import { HttpStatus } from '@nestjs/common';

/**
 * Declarative mapping between one internal thrown error type and one public HTTP error
 * contract.
 */
export type ExpectedErrorMappingDefinition = {
  // errorType stores an Error class reference.
  // Its constructor parameters are intentionally ignored here because the
  // mapping only needs the class identity, not how to instantiate it.
  errorType: new (...args: never[]) => Error;
  code: string;
  httpStatus: HttpStatus;
};
