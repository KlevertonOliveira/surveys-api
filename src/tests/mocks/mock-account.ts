import { faker } from "@faker-js/faker";

export const mockAccount = {
  id: faker.string.uuid(),
  name: faker.person.firstName(),
  email: faker.internet.email(),
  password: faker.internet.password(),
};
