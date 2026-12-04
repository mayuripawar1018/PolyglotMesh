
package com.polyglotmesh.dto;

public record ExecuteResponse(
    String language,
    String output,
    String error,
    long executionTimeMs
) {}
