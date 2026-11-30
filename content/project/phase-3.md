## Goal
Production-grade custom actions with integrations, security, error handling, tests and observability.

## Components
| Component | Type | Notes |
|---|---|---|
| `NW_GetOrderStatusAction` | Invocable Apex | See lesson *Building Apex agent actions* — full class + tests |
| `NW_RecommendProductsAction` | Invocable Apex | Uses recent product views + stock; excludes purchased SKUs |
| `NW_OmsClient` | Apex service | Named Credential `Northwind_OMS`, timeouts, retries for idempotent GETs |
| `NW_Log` | Apex utility | Writes `Integration_Log__c` (or publishes a Platform Event) |
| Verify Customer / Create Return Case | Flow | Phase 2 |

## OMS client (callout pattern)

```apex title="NW_OmsClient.cls" label=executable
public with sharing class NW_OmsClient {
    public class OmsException extends Exception {}

    public static Map<String, Object> getOrder(String orderNumber) {
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:Northwind_OMS/api/orders/' + EncodingUtil.urlEncode(orderNumber, 'UTF-8'));
        req.setMethod('GET');
        req.setTimeout(10000);
        try {
            HttpResponse res = new Http().send(req);
            if (res.getStatusCode() == 200) {
                return (Map<String, Object>) JSON.deserializeUntyped(res.getBody());
            }
            if (res.getStatusCode() == 404) {
                return null;
            }
            throw new OmsException('OMS returned ' + res.getStatusCode());
        } catch (CalloutException e) {
            throw new OmsException('OMS unreachable: ' + e.getMessage());
        }
    }
}
```

```apex title="NW_OmsClientTest.cls — mock" label=executable
@IsTest
private class NW_OmsClientTest {
    private class OkMock implements HttpCalloutMock {
        public HttpResponse respond(HttpRequest req) {
            HttpResponse r = new HttpResponse();
            r.setStatusCode(200);
            r.setBody('{"order_id":"SO-10045","status":"DELAYED"}');
            return r;
        }
    }
    private class ErrorMock implements HttpCalloutMock {
        public HttpResponse respond(HttpRequest req) {
            HttpResponse r = new HttpResponse();
            r.setStatusCode(503);
            return r;
        }
    }
    @IsTest static void returnsOrder() {
        Test.setMock(HttpCalloutMock.class, new OkMock());
        Map<String, Object> o = NW_OmsClient.getOrder('SO-10045');
        Assert.areEqual('DELAYED', (String) o.get('status'));
    }
    @IsTest static void surfaces503AsOmsException() {
        Test.setMock(HttpCalloutMock.class, new ErrorMock());
        try {
            NW_OmsClient.getOrder('SO-10045');
            Assert.fail('Expected OmsException');
        } catch (NW_OmsClient.OmsException e) {
            Assert.isTrue(e.getMessage().contains('503'));
        }
    }
}
```

## Security controls
- `with sharing` + `WITH USER_MODE` on every query; ownership check against the **verified** contact.
- Named Credential / External Credential for OMS auth — no secrets in code or custom settings.
- Outputs limited to fields the customer may see; internal notes never returned.
- Agent user permission set reviewed (Admin Playground → *Least-privilege agent user*).

## Logging & monitoring
- `NW_Log.error(source, exception)` writes a log record with correlation ID, action name, user, timestamp.
- Dashboard: action error rate, OMS latency (p95), escalations per day.
- Alert when error rate > 5% over 15 minutes.

## Expected results
- All Developer Playground code reviews pass.
- In an org: `sf apex run test --code-coverage` passes with assertions on every behavior (≥ 85% coverage as a team standard; the platform minimum for production deployment is 75%).
