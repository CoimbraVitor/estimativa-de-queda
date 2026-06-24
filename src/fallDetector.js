const DEFAULT_CONFIG = {
  lowGThreshold: 0.48,
  impactThreshold: 2.65,
  hardImpactThreshold: 3.35,
  freefallWindowMs: 900,
  cooldownMs: 4500,
};

const INITIAL_STATUS = {
  phase: 'monitoring',
  message: 'Monitorando movimentos do aparelho.',
};

export function createFallDetector(config = DEFAULT_CONFIG) {
  let phase = 'monitoring';
  let freefallStartedAt = 0;
  let cooldownUntil = 0;

  function reset() {
    phase = 'monitoring';
    freefallStartedAt = 0;
    cooldownUntil = 0;
  }

  function update(sample, now = Date.now()) {
    const reading = normalizeReading(sample);

    if (now < cooldownUntil) {
      return {
        reading,
        status: {
          phase: 'cooldown',
          message: 'Alerta registrado; aguardando estabilizacao do sensor.',
        },
        event: null,
      };
    }

    if (phase === 'cooldown') {
      phase = 'monitoring';
    }

    if (reading.magnitude >= config.hardImpactThreshold) {
      return triggerEvent(now, reading, 'Impacto extremo sem fase previa de queda livre');
    }

    if (phase === 'monitoring' && reading.magnitude <= config.lowGThreshold) {
      phase = 'freefall';
      freefallStartedAt = now;
      return {
        reading,
        status: {
          phase,
          message: 'Possivel queda livre detectada; aguardando impacto.',
        },
        event: null,
      };
    }

    if (phase === 'freefall') {
      const elapsed = now - freefallStartedAt;

      if (reading.magnitude >= config.impactThreshold) {
        return triggerEvent(now, reading, 'Queda livre seguida por impacto forte');
      }

      if (elapsed > config.freefallWindowMs) {
        phase = 'monitoring';
        freefallStartedAt = 0;
      }
    }

    return {
      reading,
      status: buildStatus(phase, reading),
      event: null,
    };
  }

  function triggerEvent(now, reading, reason) {
    phase = 'cooldown';
    freefallStartedAt = 0;
    cooldownUntil = now + config.cooldownMs;

    const event = {
      id: now,
      detectedAt: new Date(now).toLocaleTimeString('pt-BR'),
      magnitude: reading.magnitude,
      reason,
    };

    return {
      reading,
      status: {
        phase: 'impact',
        message: 'Possivel queda detectada. Verifique a pessoa imediatamente.',
      },
      event,
    };
  }

  return { reset, update };
}

export function normalizeReading({ x, y, z }) {
  const magnitude = Math.sqrt(x * x + y * y + z * z);
  return { x, y, z, magnitude };
}

export function formatG(value) {
  return Number(value).toFixed(2);
}

export function getRiskLevel(magnitude, phase) {
  if (phase === 'impact' || magnitude >= DEFAULT_CONFIG.impactThreshold) {
    return { label: 'Alerta de queda', styleKey: 'dangerPanel' };
  }

  if (phase === 'freefall' || magnitude <= DEFAULT_CONFIG.lowGThreshold) {
    return { label: 'Movimento suspeito', styleKey: 'attentionPanel' };
  }

  return { label: 'Leitura estavel', styleKey: 'stablePanel' };
}

function buildStatus(phase, reading) {
  if (phase === 'freefall') {
    return {
      phase,
      message: 'Possivel queda livre detectada; aguardando impacto.',
    };
  }

  if (reading.magnitude >= 1.7) {
    return {
      phase,
      message: 'Movimento brusco detectado, ainda abaixo do criterio de queda.',
    };
  }

  return INITIAL_STATUS;
}
