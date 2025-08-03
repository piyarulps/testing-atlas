import { BasicRequest } from 'hosted-utils';
import { fieldInfo } from 'internal/field-info';
import { instanceContext } from 'common/instance-context';
import { MessageParticipant } from 'common/message-participant';
import { PaymentMessage } from 'common/messages/payment-message';
import { RequestFactory } from 'internal/internal-handlers';
import { SDKCommunication } from 'internal/sdk-communication';

describe('[UNIT TEST] Handler.', () => {
  describe('for request factory', () => {
    const CORRELATION_ID = 'correlationId12345';
    const INVOCATION_ID = 'invocationId12345';

    const MESSAGE: PaymentMessage = {
      invocationId: INVOCATION_ID,
    } as any;

    const EXPECTED_CLIENT_INFO = {
      correlationId: CORRELATION_ID,
      version: '$VERSION$',
      invocationId: INVOCATION_ID,
      appName: 'paysafe.js',
    };

    const EXPECTED_REQUEST_FROM_DATE: BasicRequest = {
      card: {
        cardNum: '4111111111111111',
        cardExpiry: {
          month: '10',
          year: '2020',
        },
        cvv: '656',
      },
    };

    const EXPECTED_REQUEST_FROM_YEAR_MONTH: BasicRequest = {
      card: {
        cardNum: '4111111111111111',
        cardExpiry: {
          month: '12',
          year: '2021',
        },
        cvv: '656',
      },
    };

    const EXPECTED_REQUEST_NO_CVV: BasicRequest = {
      card: {
        cardNum: '4111111111111111',
        cardExpiry: {
          month: '10',
          year: '2020',
        },
      },
    };

    let instanceContextForInstanceIdSpy: jasmine.Spy;

    beforeAll(() => {
      fieldInfo.instanceId = CORRELATION_ID;
    });

    beforeEach(() => {
      instanceContextForInstanceIdSpy = spyOn(instanceContext, 'forInstanceId').and.stub();
    });

    afterEach(() => {
      SDKCommunication.clear();
    });

    it('should build request with the collected card data with expiry date configuration', () => {
      instanceContextForInstanceIdSpy.and.returnValue({ hasExpiryDate: true });
      prepareReferences('4111111111111111', '656', '10 / 20', null, null);

      const request = RequestFactory.buildRequestFrom(MESSAGE);

      expect(request).toEqual(EXPECTED_REQUEST_FROM_DATE);
    });

    it('should build request with the collected card data with expiry year and month configuration', () => {
      instanceContextForInstanceIdSpy.and.returnValue({ hasExpiryDate: false });
      prepareReferences('4111111111111111', '656', null, '12', '21');

      const request = RequestFactory.buildRequestFrom(MESSAGE);

      expect(request).toEqual(EXPECTED_REQUEST_FROM_YEAR_MONTH);
    });

    ['4111-1111-1111-1111', '4111 1111 1111 1111'].forEach((cardNumber) => {
      it(`should build request with the collected data without card number separator ('${cardNumber}')`, () => {
        instanceContextForInstanceIdSpy.and.returnValue({ hasExpiryDate: true });
        prepareReferences(cardNumber, '656', '10 / 20', null, null);

        const request = RequestFactory.buildRequestFrom(MESSAGE);

        expect(request).toEqual(EXPECTED_REQUEST_FROM_DATE);
      });
    });

    it('should build request with correct holder name and billing address', () => {
      instanceContextForInstanceIdSpy.and.returnValue({ hasExpiryDate: false });
      prepareReferences('4111111111111111', '656', null, '12', '21');
      const address = {
        country: 'CA',
        zip: 'M5H',
        state: 'ON',
        city: 'Smiths Falls',
        street: 'Aberdeen Ave',
        street2: 'No. 96',
      };
      const messageWithAddress: PaymentMessage = {
        invocationId: INVOCATION_ID,
        holderName: 'John Smith',
        country: address.country,
        zip: address.zip,
        state: address.state,
        city: address.city,
        street: address.street,
        street2: address.street2,
      };

      const request = RequestFactory.buildRequestFrom(messageWithAddress);

      expect(request).toEqual({
        card: {
          cardNum: '4111111111111111',
          cardExpiry: {
            month: '12',
            year: '2021',
          },
          cvv: '656',
          holderName: 'John Smith',
        },
        billingAddress: address,
      });
    });

    it('should construct clientInfo with correct values', () => {
      expect(RequestFactory.constructClientInfo(INVOCATION_ID)).toEqual(EXPECTED_CLIENT_INFO);
    });

    it('should build request with no cvv in card data', () => {
      instanceContextForInstanceIdSpy.and.returnValue({ hasExpiryDate: true });
      prepareReferences('4111111111111111', '', '10 / 20', null, null);

      const request = RequestFactory.buildRequestFrom(MESSAGE);

      expect(request).toEqual(EXPECTED_REQUEST_NO_CVV);
    });

    function prepareReferences(cardNumber: string, cvv: string, date: string, month: string, year: string): void {
      addReference(cardNumber, MessageParticipant.CardNumber);
      addReference(cvv, MessageParticipant.Cvv);
      addReference(date, MessageParticipant.ExpiryDate);
      addReference(month, MessageParticipant.ExpiryMonth);
      addReference(year, MessageParticipant.ExpiryYear);
    }

    function addReference(value: string, participant: MessageParticipant): void {
      if (value || value === '') {
        SDKCommunication.add(participant, mockFrameReference(value));
      }
    }

    function mockFrameReference(value: string): Window {
      const inputMock = {} as HTMLInputElement;
      inputMock.value = value;
      const documentMock: Document = jasmine.createSpyObj('Document', ['getElementsByTagName']);
      const getElementsByTagNameSpy = documentMock.getElementsByTagName as jasmine.Spy;
      getElementsByTagNameSpy.and.returnValue([inputMock]);
      const frameReferenceMock = { document: documentMock };
      return frameReferenceMock as Window;
    }
  });
});
