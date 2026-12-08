
package com.polyglotmesh.service;

import com.polyglotmesh.dto.ExecuteResponse;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.concurrent.TimeUnit;

@Service
public class JavaExecutionService {

    public ExecuteResponse execute(String code) {

        long start = System.nanoTime();
        Path tempDir = null;

        try {
            tempDir = Files.createTempDirectory("polyglot-java-");

            Path source = tempDir.resolve("Main.java");
            Path output = tempDir.resolve("output.txt");

            Files.writeString(source, code, StandardCharsets.UTF_8);

            Process compile = new ProcessBuilder(
                    "javac",
                    "-d", tempDir.toString(),
                    source.toString()
            )
            .redirectErrorStream(true)
            .redirectOutput(output.toFile())
            .start();

            if (!compile.waitFor(15, TimeUnit.SECONDS)) {
                compile.destroyForcibly();
                return new ExecuteResponse(
                        "java", "", "Compilation timed out.", 0
                );
            }

            String compileOutput = Files.readString(output);

            if (compile.exitValue() != 0) {
                return new ExecuteResponse(
                        "java", "", compileOutput,
                        (System.nanoTime() - start) / 1_000_000
                );
            }

            Process run = new ProcessBuilder(
                    "java", "-cp", tempDir.toString(), "Main"
            )
            .redirectErrorStream(true)
            .redirectOutput(output.toFile())
            .start();

            if (!run.waitFor(10, TimeUnit.SECONDS)) {
                run.destroyForcibly();
                return new ExecuteResponse(
                        "java", "", "Execution timed out.",
                        (System.nanoTime() - start) / 1_000_000
                );
            }

            String result = Files.readString(output);

            return new ExecuteResponse(
                    "java",
                    run.exitValue() == 0 ? result : "",
                    run.exitValue() == 0 ? null : result,
                    (System.nanoTime() - start) / 1_000_000
            );

        } catch (Exception e) {
            return new ExecuteResponse(
                    "java", "",
                    "Java Error: " + e.getMessage(),
                    (System.nanoTime() - start) / 1_000_000
            );

        } finally {
            if (tempDir != null) {
                try (var paths = Files.walk(tempDir)) {
                    paths.sorted(Comparator.reverseOrder())
                            .forEach(path -> {
                                try {
                                    Files.deleteIfExists(path);
                                } catch (Exception ignored) {
                                }
                            });
                } catch (Exception ignored) {
                }
            }
        }
    }
}
