# Dam Haji — AWS Deployment

Static game hosted on a private S3 bucket behind CloudFront, deployed by the CloudFormation stack `dam-haji-game` (`infra/site.yaml`) in `ap-southeast-2`.

```mermaid
flowchart LR
    user([Player's browser])

    subgraph edge["AWS global edge (CloudFront)"]
        cf["CloudFront distribution<br/>E36A108GOVKZLR<br/>dhhwhs5isbr2n.cloudfront.net<br/>HTTP/2 + HTTP/3 · PriceClass_100<br/>default root: index.html"]
        rhp["Response headers policy<br/>Managed-SecurityHeadersPolicy<br/>HSTS · X-Frame-Options · nosniff<br/>Referrer-Policy · X-XSS-Protection"]
        oac["Origin Access Control<br/>ELZMPCYNKQ49H<br/>(SigV4 signing)"]
    end

    subgraph region["ap-southeast-2 (project Region)"]
        subgraph stack["CloudFormation stack: dam-haji-game"]
            bucket[("S3 bucket (private)<br/>dam-haji-game-sitebucket-ih59fbck3add<br/>DeletionPolicy: Retain")]
            policy["Bucket policy<br/>allow cloudfront.amazonaws.com<br/>only if SourceArn = this distribution"]
        end
    end

    dev(["Developer (Windows)"])

    user -- "HTTP request" --> cf
    cf -. "HTTP → HTTPS redirect" .-> user
    cf --- rhp
    cf -- "cache miss" --> oac
    oac -- "signed GetObject" --> bucket
    policy -. "authorizes" .-> bucket

    dev -- "aws s3 cp<br/>(explicit content-type)" --> bucket
    dev -- "aws cloudfront<br/>create-invalidation" --> cf
```

## Resources

| Resource | Type | ID |
|---|---|---|
| Distribution | `AWS::CloudFront::Distribution` | `E36A108GOVKZLR` |
| Origin access control | `AWS::CloudFront::OriginAccessControl` | `ELZMPCYNKQ49H` |
| Site bucket | `AWS::S3::Bucket` | `dam-haji-game-sitebucket-ih59fbck3add` |
| Bucket policy | `AWS::S3::BucketPolicy` | on the site bucket |
| Response headers policy | AWS managed (not in the stack) | `67f7725c-6f97-4210-82d7-5512b31e9d03` |

## Response headers

`Managed-SecurityHeadersPolicy` adds these headers to every response:

| Header | Value |
|---|---|
| `Strict-Transport-Security` | `max-age=31536000` |
| `X-Frame-Options` | `SAMEORIGIN` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `X-XSS-Protection` | `1; mode=block` |

It does **not** set a `Content-Security-Policy`.

## Request flow

1. The browser requests `https://dhhwhs5isbr2n.cloudfront.net`. Plain HTTP is redirected to HTTPS.
2. CloudFront serves the file from the edge cache on a hit.
3. On a miss, CloudFront signs the request with OAC and fetches the object from S3.
4. The bucket policy only allows requests from this distribution, so the bucket has no public access.

## Update flow

1. Upload each changed file with `aws s3 cp` and an explicit content type.
2. Run a CloudFront invalidation. In Git Bash, prefix it with `MSYS_NO_PATHCONV=1` so the `/*` path isn't mangled.
