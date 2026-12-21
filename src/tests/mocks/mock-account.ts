import { AccountModel } from "@/domain/models";
import { faker } from "@faker-js/faker";

export const mockAccount: AccountModel = {
  id: faker.string.uuid(),
  name: faker.person.firstName(),
  email: faker.internet.email(),
  password: faker.internet.password(),
};
