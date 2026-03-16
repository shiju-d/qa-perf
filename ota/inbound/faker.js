// Replace 'en' with your preferred locale if needed
import { faker } from 'https://cdn.jsdelivr.net/npm/@faker-js/faker@8.4.1/dist/esm/locale/en.mjs';

export default function () {
  console.log(faker.person.fullName());
  console.log(faker.internet.email());
  const currency = faker.finance.currencyCode();
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const company = faker.company.name();

  console.log(currency);
  console.log(firstName);
  console.log(lastName);
  console.log(company);
  console.log(faker.address.zipCode());
}

