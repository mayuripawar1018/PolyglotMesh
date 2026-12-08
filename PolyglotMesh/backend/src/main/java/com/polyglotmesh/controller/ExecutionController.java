
package com.polyglotmesh.controller;

import com.polyglotmesh.dto.ExecuteRequest;
import com.polyglotmesh.dto.ExecuteResponse;
import com.polyglotmesh.service.PolyglotExecutionService;

import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class ExecutionController {

    private final PolyglotExecutionService service;

    public ExecutionController(PolyglotExecutionService service) {
        this.service = service;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
            "status", "UP",
            "application", "PolyglotMesh"
        );
    }

  
@GetMapping("/languages")
public Map<String, Object> languages() {
    return Map.of(
        "languages",
        new String[]{"javascript", "python", "java"},
        "totalLanguages", 3,
        "message", "Supported languages retrieved successfully"
    );
}
    @PostMapping("/execute")
public ExecuteResponse execute(
        @RequestBody(required = false) ExecuteRequest request) {

    if (request == null) {
        throw new org.springframework.web.server.ResponseStatusException(
            org.springframework.http.HttpStatus.BAD_REQUEST,
            "Execution request cannot be empty"
        );
    }

    return service.execute(request);
}
}
