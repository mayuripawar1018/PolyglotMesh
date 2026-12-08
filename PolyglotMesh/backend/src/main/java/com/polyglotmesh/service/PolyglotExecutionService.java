
package com.polyglotmesh.service;

import com.polyglotmesh.dto.ExecuteRequest;
import com.polyglotmesh.dto.ExecuteResponse;

import org.graalvm.polyglot.Context;
import org.graalvm.polyglot.HostAccess;
import org.graalvm.polyglot.PolyglotException;
import org.graalvm.polyglot.Value;

import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Service
public class PolyglotExecutionService {

    private static final int MAX_CODE_CHARS = 20000;

    private final JavaExecutionService javaExecutionService;

public PolyglotExecutionService(
        JavaExecutionService javaExecutionService) {
    this.javaExecutionService = javaExecutionService;
}

    public ExecuteResponse execute(ExecuteRequest request) {

        String language = request == null || request.language() == null
                ? ""
                : request.language().trim().toLowerCase(Locale.ROOT);

        String code = request == null || request.code() == null
                ? ""
                : request.code();

if (language.equals("java")) {
    if (code.isBlank()) {
        return new ExecuteResponse(
            language, "", "Please enter code to execute.", 0
        );
    }

    if (code.length() > MAX_CODE_CHARS) {
        return new ExecuteResponse(
            language, "", "Code is too long (limit: 20,000 characters).", 0
        );
    }

    return javaExecutionService.execute(code);

}
     if (!language.equals("javascript")
        && !language.equals("python")
        && !language.equals("java")) {

    return new ExecuteResponse(
            language,
            "",
            "Unsupported language. Choose javascript, python or java.",
            0
    );
}

// Java execution
if (language.equals("java")) {
    return new ExecuteResponse(
        language,
        "",
        "Java execution is not configured yet.",
        0
    );
}

// Empty code validation
if (code.isBlank()) {
    return new ExecuteResponse(
        language, "", "Please enter code to execute.", 0
    );
}
        if (code.isBlank())
            return new ExecuteResponse(
                    language,
                    "",
                    "Please enter code to execute.",
                    0
            );

        if (code.length() > MAX_CODE_CHARS)
            return new ExecuteResponse(
                    language,
                    "",
                    "Code is too long (limit: 20,000 characters).",
                    0
            );

        long start = System.nanoTime();
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();

        try (
                PrintStream captured = new PrintStream(buffer, true, StandardCharsets.UTF_8);

                Context context = Context.newBuilder(
                                language.equals("javascript") ? "js" : "python"
                        )
                        .option("engine.WarnInterpreterOnly", "false")
                        .allowHostAccess(HostAccess.NONE)
                        .allowHostClassLookup(name -> false)
                        .allowIO(false)
                        .allowNativeAccess(false)
                        .allowCreateThread(false)
                        .allowEnvironmentAccess(org.graalvm.polyglot.EnvironmentAccess.NONE)
                        .out(captured)
                        .err(captured)
                        .build()
        ) {

            Value result = context.eval(
                    language.equals("javascript") ? "js" : "python",
                    code
            );

            String output = buffer.toString(StandardCharsets.UTF_8);

            if (result != null
                    && !result.isNull()
                    && !result.toString().isBlank()
                    && !result.toString().equals("undefined"))
                output += (output.isEmpty() ? "" : System.lineSeparator())
                        + result.toString();

            return new ExecuteResponse(
                    language,
                    output,
                    null,
                    (System.nanoTime() - start) / 1_000_000
            );
        }

        catch (PolyglotException ex) {
            String err = (ex.isSyntaxError() ? "Syntax Error: " : "Execution Error: ")
                    + ex.getMessage();

            return new ExecuteResponse(
                    language,
                    buffer.toString(StandardCharsets.UTF_8),
                    err,
                    (System.nanoTime() - start) / 1_000_000
            );
        }

        catch (Exception ex) {
            return new ExecuteResponse(
                    language,
                    buffer.toString(StandardCharsets.UTF_8),
                    "Runtime Error: " + ex.getMessage(),
                    (System.nanoTime() - start) / 1_000_000
            );
        }
    }
}
