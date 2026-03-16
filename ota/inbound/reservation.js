// Prerequisites:
// 1) Install k6 and ensure `k6` is available in PATH.
// 2) Run from this folder: ota/inbound
// 3) Network access to the target OTA endpoint.
// 4) Internet access is needed to load faker from jsdelivr CDN import.
//
// Usage:
// VUS=2 ITERATIONS=5 k6 run reservation.js creates 5 reservations per VU, with 2 VUs (total 10 reservations)
// VUS=1 ITERATIONS=10 k6 run reservation.js creates 10 reservations with 1 VU
// Optional vars:
// HOTEL_CODE=IMPERIAL

import http from 'k6/http';
import { check, sleep } from 'k6';
import { faker } from 'https://cdn.jsdelivr.net/npm/@faker-js/faker@8.4.1/dist/esm/locale/en.mjs';

const vus = Number(__ENV.VUS || 1);
const iterations = Number(__ENV.ITERATIONS || 1);

export const options = {
  scenarios: {
    faker_test: {
      executor: 'per-vu-iterations',
         vus,
         iterations,
    },
  },
};

export default function () {
   const random10Digits = () => Math.floor(1000000000 + (Math.random() * 9000000000)).toString();
   const random18Digits = () => {
      let result = '';

      for (let i = 0; i < 18; i += 1) {
         const min = i === 0 ? 1 : 0;
         result += Math.floor(min + (Math.random() * (10 - min))).toString();
      }

      return result;
   };

   const url = 'https://ifc-dev.stayntouch.com/ota/travel_click/2011b';

  // Reuse these variables where consistency is required in the XML
  const messageId = random18Digits();
  const uniqueId = random10Digits();
  const currency = 'GBP';
  const ratePlanCode = ['RCH893D12I103T177273', 'RCH893D12I107T177273', 'RCH893D12I111T177273'][Math.floor(Math.random() * 3)];
  const roomTypeCode = ['type1', 'type2', 'type6'][Math.floor(Math.random() * 3)];
  const ratePlanCategory = 'NEGOTIATED';
  const hotelCode = __ENV.HOTEL_CODE || 'IMPERIAL';
  const guaranteeDescription = 'GTE REQUIRED AT TIME OF BOOKING BY IATA OR CC FULL PAYMENT TAKEN AT LOCAL TIME ON ARRIVAL DAY';
  const firstName = 'PERFTEST'; // faker.person.firstName();
  const lastName = faker.person.lastName();
  const company = faker.company.name();
  const iataCompanyName = faker.company.name();
  const corporateCompanyName = faker.company.name();
  const customerProfileId = random10Digits();
  const companyProfileId = random10Digits();
  const corporateProfileId = faker.string.alpha(5).toUpperCase();
  const sabreReservationId = `${faker.string.alphanumeric(6).toUpperCase()}`;
  const countryCode = faker.location.countryCode();
  const country = faker.location.country();
  const phoneNumber = faker.phone.number();
  const currentTimestamp = new Date().toISOString().slice(0, 19);
  const startBoundary = new Date();
  const endBoundary = new Date(startBoundary.getTime() + (7 * 24 * 60 * 60 * 1000));
  const dates = faker.date.betweens({from: startBoundary, to: endBoundary, count: 2});
  const stayStart = dates[0] <= dates[1] ? dates[0] : dates[1];
  const stayEnd = dates[0] <= dates[1] ? dates[1] : dates[0];

  const xmlPayload = `<?xml version="1.0" encoding="utf-8"?>
<soapenv:Envelope xmlns:soapenv="http://www.w3.org/2003/05/soap-envelope" xmlns:wsa="http://www.w3.org/2005/08/addressing" xmlns:htn="http://pms.ihotelier.com/HTNGService/services/HTNG2011BService">
  <soapenv:Header>
    <wsa:MessageID>${messageId}</wsa:MessageID>
    <wsa:To>${url}</wsa:To>
    <wsa:ReplyTo><wsa:Address>http://www.w3.org/2005/08/addressing/anonymous</wsa:Address></wsa:ReplyTo>
    <wsa:Action>http://htng.org/2011B/HTNG2011B_SubmitResult</wsa:Action>
  </soapenv:Header>
  <soapenv:Body>
   <OTA_HotelResNotifRQ xmlns="http://www.opentravel.org/OTA/2003/05" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.opentravel.org/OTA/2003/05 OTA_HotelResNotifRQ.xsd" Version="1.003" EchoToken="${messageId}" TimeStamp="${currentTimestamp}" ResStatus="Commit" PrimaryLangID="EN">
       <POS>
          <Source>
             <RequestorID Type="14" ID="Travelclick"/>
             <BookingChannel Type="1" Primary="1"><CompanyName Code="SABRE">SABRE</CompanyName></BookingChannel>
          </Source>
          <Source>
             <BookingChannel Type="5" Primary="0"><CompanyName Code="TC">Travelclick</CompanyName></BookingChannel>
          </Source>
       </POS>
       <HotelReservations>
          <HotelReservation CreatorID="Travelclick" CreateDateTime="${currentTimestamp}" ResStatus="Reserved">
             <UniqueID ID="${uniqueId}" Type="14"/>
             <RoomStays>
                <RoomStay MarketCode="" SourceOfBusiness="SABRE">
                   <RatePlans>
                      <RatePlan RatePlanCode="${ratePlanCode}"/>
                   </RatePlans>
                   <RoomRates>
                      <RoomRate RoomTypeCode="${roomTypeCode}" NumberOfUnits="1" RatePlanCode="${ratePlanCode}" RatePlanCategory="${ratePlanCategory}">
                         <Rates>
                            <Rate EffectiveDate="${stayStart.toISOString().split('T')[0]}" ExpireDate="${stayEnd.toISOString().split('T')[0]}" RateTimeUnit="DAY" UnitMultiplier="1">
                               <Base AmountAfterTax="71.1" CurrencyCode="${currency}">
                                  <Taxes Amount="0.0" CurrencyCode="${currency}"/>
                               </Base>
                            </Rate>
                         </Rates>
                      </RoomRate>
                   </RoomRates>
                   <GuestCounts IsPerRoom="1">
                      <GuestCount AgeQualifyingCode="10" Count="1"/>
                   </GuestCounts>
                   <TimeSpan Start="${stayStart.toISOString().split('T')[0]}" End="${stayEnd.toISOString().split('T')[0]}"/>
                   <Guarantee GuaranteeCode="NONE" GuaranteeType="None">
                      <GuaranteesAccepted>
                         <GuaranteeAccepted>
                            <PaymentCard CardType="1" CardCode="VI" CardNumber="${faker.finance.creditCardNumber()}" ExpireDate="0727">
                               <CardHolderName>${firstName} ${lastName}</CardHolderName>
                            </PaymentCard>
                         </GuaranteeAccepted>
                      </GuaranteesAccepted>
                      <GuaranteeDescription>
                         <Text>${guaranteeDescription}</Text>
                      </GuaranteeDescription>
                   </Guarantee>
                   <Total AmountAfterTax="71.1" CurrencyCode="${currency}">
                      <Taxes Amount="0.0" CurrencyCode="${currency}"/>
                   </Total>
                   <BasicPropertyInfo HotelCode="${hotelCode}"/>
                   <ResGuestRPHs>
                      <ResGuestRPH RPH="0"/>
                   </ResGuestRPHs>
                   <Comments>
                      <Comment Name="RESERVATION" GuestViewable="1">
                         <Text>*H01*</Text>
                      </Comment>
                      <Comment Name="RESERVATION" GuestViewable="1">
                         <Text>AA</Text>
                      </Comment>
                   </Comments>
                </RoomStay>
             </RoomStays>
             <ResGuests>
                <ResGuest ResGuestRPH="0" PrimaryIndicator="1">
                   <Profiles>
                      <ProfileInfo>
                         <UniqueID ID="${customerProfileId}" Type="1" ID_Context="Customer"/>
                         <Profile ProfileType="1" ShareAllMarketInd="No" ShareAllOptOutInd="Yes">
                            <Customer>
                               <PersonName>
                                  <NamePrefix/>
                                  <GivenName>${firstName}</GivenName>
                                  <Surname>${lastName}</Surname>
                               </PersonName>
                               <Telephone/>
                               <Address Type="1">
                                  <StateProv/>
                                  <CountryName Code="${countryCode}"/>
                               </Address>
                            </Customer>
                         </Profile>
                      </ProfileInfo>
                      <ProfileInfo>
                         <UniqueID ID="${companyProfileId}" Type="5" ID_Context="IATA"/>
                         <Profile ProfileType="4">
                            <CompanyInfo>
                               <CompanyName>${iataCompanyName}</CompanyName>
                               <AddressInfo>
                                  <AddressLine>${faker.location.streetAddress()}</AddressLine>
                                  <CityName>${faker.location.city()}</CityName>
                                  <PostalCode>${faker.location.zipCode()}</PostalCode>
                                  <StateProv/>
                                  <CountryName Code="${countryCode}">${country}</CountryName>
                               </AddressInfo>
                               <TelephoneInfo PhoneLocationType="7" PhoneTechType="1" PhoneNumber="${phoneNumber}" FormattedInd="1"/>
                               <TelephoneInfo PhoneLocationType="7" PhoneTechType="3" PhoneNumber="-" FormattedInd="1"/>
                               <Email>${faker.internet.email()}</Email>
                            </CompanyInfo>
                         </Profile>
                      </ProfileInfo>
                      <ProfileInfo>
                         <UniqueID ID="${corporateProfileId}" Type="4" ID_Context="Company"/>
                         <Profile ProfileType="3">
                            <CompanyInfo>
                               <CompanyName>${corporateCompanyName}</CompanyName>
                               <AddressInfo>
                                  <StateProv/>
                                  <CountryName/>
                               </AddressInfo>
                               <TelephoneInfo PhoneLocationType="7" PhoneTechType="1" PhoneNumber="000000" FormattedInd="0"/>
                            </CompanyInfo>
                         </Profile>
                      </ProfileInfo>
                   </Profiles>
                </ResGuest>
             </ResGuests>
             <ResGlobalInfo>
                <HotelReservationIDs>
                   <HotelReservationID ResID_Value="${uniqueId}" ResID_Type="14" ResID_Source="TRAVELCLICK"/>
                   <HotelReservationID ResID_Value="${sabreReservationId}" ResID_Type="22" ResID_Source="SABRE"/>
                </HotelReservationIDs>
             </ResGlobalInfo>
          </HotelReservation>
       </HotelReservations>
    </OTA_HotelResNotifRQ>
  </soapenv:Body>
</soapenv:Envelope>`;

// console.log(xmlPayload);
   console.log(`Sending reservation for ${firstName} ${lastName} with reservation ID ${sabreReservationId}`);

  const res = http.post(url, xmlPayload, {
    headers: { 'Content-Type': 'application/soap+xml; charset=utf-8' },
  });

  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(0.1);
}
