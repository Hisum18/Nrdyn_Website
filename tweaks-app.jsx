// tweaks-app.jsx — Tweaks panel for nrdyn landing

function NrdynTweaks() {
  const [t, setTweak] = useTweaks(window.TWEAK_DEFAULTS);

  React.useEffect(() => {
    if (window.__applyNrdynTweaks) window.__applyNrdynTweaks(t);
  }, [t.variant, t.theme, t.accent, t.speed, t.intensity]);

  return (
    <TweaksPanel title="Tweaks">
      <TweakSection label="3D Scene" />
      <TweakRadio
        label="Variant"
        value={t.variant}
        options={['agent', 'network', 'neural']}
        onChange={(v) => setTweak('variant', v)}
      />
      <TweakSlider
        label="Rotation"
        value={t.speed}
        min={0} max={3} step={0.1}
        onChange={(v) => setTweak('speed', v)}
      />
      <TweakSlider
        label="Intensity"
        value={t.intensity}
        min={0.2} max={2} step={0.05}
        onChange={(v) => setTweak('intensity', v)}
      />

      <TweakSection label="Theme" />
      <TweakRadio
        label="Mode"
        value={t.theme}
        options={['dark', 'light']}
        onChange={(v) => setTweak('theme', v)}
      />
      <TweakColor
        label="Accent"
        value={t.accent}
        options={['#7A8BFF', '#2A9D8F', '#1F8A5B', '#E94E77']}
        onChange={(v) => setTweak('accent', v)}
      />
    </TweaksPanel>
  );
}

const __nrdynTweaksRoot = document.createElement('div');
document.body.appendChild(__nrdynTweaksRoot);
ReactDOM.createRoot(__nrdynTweaksRoot).render(<NrdynTweaks />);
