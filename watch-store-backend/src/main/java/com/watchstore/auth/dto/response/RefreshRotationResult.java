package com.watchstore.auth.dto.response;

import com.watchstore.auth.dto.response.LoginResponse;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class RefreshRotationResult {

    private final LoginResponse response;
    private final UUID tokenFamilyId;
    private final boolean replayDetected;
    private final boolean expired;

    public static RefreshRotationResult success(
            LoginResponse response
    ) {
        return new RefreshRotationResult(
                response, null, false, false
        );
    }

    public static RefreshRotationResult replay(
            UUID tokenFamilyId
    ) {
        return new RefreshRotationResult(
                null, tokenFamilyId, true, false
        );
    }

    public static RefreshRotationResult expiredResult() {
        return new RefreshRotationResult(
                null, null, false, true
        );
    }
}