export class SignUpController {
  handle(_httpRequest: any): any {
    return {
      body: new Error("Missing param: name"),
      statusCode: 400,
    };
  }
}
