---
title: "Everything Markdown can produce, at its worst: a field guide to the prose stylesheet"
date: 2026-12-20
lastmod: 2026-12-21
description: "Wide tables, unbroken identifiers, nested lists, tall images and forty headings in one post."
tags: [kubernetes, networking, observability, retrieval-augmented-generation-evaluation, mixture-of-experts, ai-infrastructure, claude-code, open-source, distributed-systems, postgres, incident-review, rust]
---

A bare URL has nowhere to break: https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a3f2e1d0c?tab=comments&filter=unresolved&sort=recently-updated and the sentence carries on.

Inline code does the same thing: `kubectl.kubernetes.io/last-applied-configuration-for-the-ingress-controller-deployment` in the middle of a line. So does **com.fasterxml.jackson.databind.exc.InvalidDefinitionException** in bold, and a footnote.[^long]

## Unbroken headings: `spec.template.spec.containers[*].securityContext.allowPrivilegeEscalation`

Text under the heading.

### com.fasterxml.jackson.databind.exc.InvalidDefinitionException

Text under the heading.

### com.fasterxml.jackson.databind.exc.InvalidDefinitionException

The same heading twice, so the anchors must differ.

#### 用 eBPF 取代 iptables 之後，延遲為什麼反而變高？

中文段落沒有空格，所以每個字之間都可以換行。這一段用來確認行高、標點與混排 English words 的間距都正常，而且不會被裁切。

## Tables

| Model | Class | AA index | Cost per task | Context window | Active parameters | Licence | Released |
|---|---|---:|---:|---:|---:|---|---|
| Kimi K3 | open (CN) | 57 | $0.94 | 1,000,000 | 32,000,000,000 | Modified MIT | 2026-07-16 |
| DeepSeek V4 Pro | open (CN) | n/a | $0.04 | 128,000 | 37,000,000,000 | MIT | 2026-05-02 |

| Annotation | Meaning |
|---|---|
| `nginx.ingress.kubernetes.io/proxy-body-size` | Upload limit |
| `service.beta.kubernetes.io/aws-load-balancer-cross-zone-load-balancing-enabled` | Spread traffic |

| One |
|---|
| 1 |

## Lists

- A list item with a code block inside it:

  ```bash
  kubectl get pods --all-namespaces -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName --sort-by=.spec.nodeName
  ```

  - Second level
    - Third level
      - Fourth level with `kubectl.kubernetes.io/last-applied-configuration-for-the-deployment`
- [ ] An open task whose text is long enough to wrap onto a second line on a phone, so the checkbox alignment shows
- [x] A finished task

A tight task list:

- [ ] Rotate the staging certificates before the holiday freeze starts, then check that every ingress picked them up
- [x] Done
  - [ ] A subtask
- A plain item in the same list

98. Ordered lists that start high
99. Two digits
100. Three digits

Term
: A definition list, which Hugo enables by default.

## Quotes

> A quote with a list and code inside it.
>
> - `one`
> - `two`
>
> ```go
> func main() { fmt.Println("a code block inside a quote, long enough to scroll sideways on a phone") }
> ```
>
> > And a nested quote.

## Code

```go
x := 1
```

```
no language, and a single very long line that has to scroll: 2026-12-20T10:42:13.123456Z level=error msg="context deadline exceeded" component=reconciler
```

```diff
- replicas: 1
+ replicas: 3
```

```python {linenos=table,hl_lines=[2]}
def main():
    print("numbered and highlighted")
```

## Media

{{< image src="/images/projects/glint-icon.png" alt="A small image" >}}

![A wide image in a sentence](/images/projects/mdhd-today.webp) with text after it.

![An image that failed to load, whose alt text runs to a full sentence](/images/does-not-exist.png)

{{< video src="/images/projects/glint-bubble.mp4" label="A video with no poster" >}}

---

## 1. Numbered heading
## 2. Numbered heading
## 3. Numbered heading
## 4. Numbered heading
## 5. Numbered heading
## 6. Numbered heading
## 7. Numbered heading
## 8. Numbered heading
## 9. Numbered heading
## 10. Numbered heading
## 11. Numbered heading
## 12. Numbered heading
## 13. Numbered heading
## 14. Numbered heading
## 15. Numbered heading
## 16. Numbered heading
## 17. Numbered heading
## 18. Numbered heading
## 19. Numbered heading
## 20. Numbered heading
## What's next? "Quotes" & <angle brackets>

[^long]: https://example.com/research/2026/annual-report-on-the-economics-of-large-language-model-inference/appendix-b-methodology.pdf
