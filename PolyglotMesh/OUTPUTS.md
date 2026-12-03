# PolyglotMesh — Sample Outputs

These are sample programs and expected results for the demo runtime.

## JavaScript

### Code
```javascript
const a = 10;
const b = 20;
console.log("Sum =", a + b);
console.log("PolyglotMesh is working!");
a + b;
```

### Expected output
```text
Sum = 30
PolyglotMesh is working!
30
```

## Python

### Code
```python
numbers = [10, 20, 30, 40]
total = sum(numbers)
print("Numbers:", numbers)
print("Total:", total)
print("Average:", total / len(numbers))
```

### Expected output
```text
Numbers: [10, 20, 30, 40]
Total: 100
Average: 25.0
```

## Syntax error example (JavaScript)

### Code
```javascript
console.log("Hello"
```

### Expected behavior
The console displays a syntax error message returned by the backend.

## API sample

Request: `POST http://localhost:8080/api/execute`
```json
{
  "language": "javascript",
  "code": "console.log('Hello PolyglotMesh');\\n2 + 3"
}
```

Sample response shape:
```json
{
  "language": "javascript",
  "output": "Hello PolyglotMesh\\n5",
  "error": null,
  "executionTimeMs": 25
}
```
`executionTimeMs` is illustrative and varies per run.
