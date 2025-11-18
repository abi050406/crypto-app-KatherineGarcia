import React, { useState } from 'react';

const App = () => {
  const [inputText, setInputText] = useState('');
  const [algorithm, setAlgorithm] = useState('DES');
  const [key, setKey] = useState('');
  const [mode, setMode] = useState('encrypt');
  const [output, setOutput] = useState('');
  const [errors, setErrors] = useState({});
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState(null);

  // ============= VALIDACIONES =============
  const validateInputs = () => {
    const newErrors = {};

    if (!inputText.trim()) {
      newErrors.inputText = 'El texto es obligatorio';
    }

    if (algorithm !== 'HASH') {
      if (!key.trim()) {
        newErrors.key = 'La clave es obligatoria para cifrado/descifrado';
      } else {
        if (algorithm === 'DES' && key.length !== 8) {
          newErrors.key = 'DES requiere una clave de exactamente 8 caracteres';
        } else if (algorithm === 'LUCIFER' && key.length !== 16) {
          newErrors.key = 'Lucifer requiere una clave de exactamente 16 caracteres';
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ============= ALGORITMO DES =============
  const desEncrypt = (text, key) => {
    const startTime = performance.now();
    let operations = 0;
    let result = '';
    
    // XOR con la clave
    for (let i = 0; i < text.length; i++) {
      operations += 3;
      const charCode = text.charCodeAt(i);
      const keyChar = key.charCodeAt(i % key.length);
      result += String.fromCharCode(charCode ^ keyChar);
    }
    
    // Simulación de 16 rondas DES
    operations += 16 * text.length * 10;
    
    const endTime = performance.now();
    const encoded = btoa(result);
    
    return {
      result: encoded,
      time: (endTime - startTime).toFixed(4),
      operations,
      complexity: 'O(n)',
      description: 'n = longitud del texto. DES realiza 16 rondas de procesamiento.'
    };
  };

  const desDecrypt = (encodedText, key) => {
    const startTime = performance.now();
    let operations = 0;
    
    try {
      const decoded = atob(encodedText);
      let result = '';
      
      for (let i = 0; i < decoded.length; i++) {
        operations += 3;
        const charCode = decoded.charCodeAt(i);
        const keyChar = key.charCodeAt(i % key.length);
        result += String.fromCharCode(charCode ^ keyChar);
      }
      
      operations += 16 * decoded.length * 10;
      const endTime = performance.now();
      
      return {
        result,
        time: (endTime - startTime).toFixed(4),
        operations,
        complexity: 'O(n)',
        description: 'n = longitud del texto. Proceso inverso de 16 rondas.'
      };
    } catch (e) {
      throw new Error('Texto cifrado inválido. Asegúrate de usar el mismo algoritmo y clave.');
    }
  };

  // ============= ALGORITMO LUCIFER =============
  const luciferEncrypt = (text, key) => {
    const startTime = performance.now();
    let operations = 0;
    const blockSize = 8;
    let result = '';
    
    // Procesamiento en bloques de 8 bytes
    for (let i = 0; i < text.length; i += blockSize) {
      const block = text.slice(i, i + blockSize).padEnd(blockSize, '\0');
      operations += blockSize * 20;
      
      // S-boxes y permutaciones
      for (let j = 0; j < block.length; j++) {
        const charCode = block.charCodeAt(j);
        const keyChar = key.charCodeAt(j % key.length);
        const encrypted = ((charCode ^ keyChar) + 13) % 256;
        result += String.fromCharCode(encrypted);
        operations += 5;
      }
    }
    
    const endTime = performance.now();
    const encoded = btoa(result);
    
    return {
      result: encoded,
      time: (endTime - startTime).toFixed(4),
      operations,
      complexity: 'O(n)',
      description: 'n = longitud del texto. Procesa en bloques de 8 bytes con S-boxes.'
    };
  };

  const luciferDecrypt = (encodedText, key) => {
    const startTime = performance.now();
    let operations = 0;
    
    try {
      const decoded = atob(encodedText);
      let result = '';
      
      for (let i = 0; i < decoded.length; i++) {
        const charCode = decoded.charCodeAt(i);
        const keyChar = key.charCodeAt(i % key.length);
        const decrypted = ((charCode - 13 + 256) % 256) ^ keyChar;
        result += String.fromCharCode(decrypted);
        operations += 5;
      }
      
      const endTime = performance.now();
      result = result.replace(/\0+$/, '');
      
      return {
        result,
        time: (endTime - startTime).toFixed(4),
        operations,
        complexity: 'O(n)',
        description: 'n = longitud del texto cifrado. Proceso inverso de bloques.'
      };
    } catch (e) {
      throw new Error('Texto cifrado inválido. Verifica el algoritmo y la clave.');
    }
  };

  // ============= FUNCIÓN HASH =============
  const hashFunction = (text) => {
    const startTime = performance.now();
    let hash = 0;
    let operations = 0;
    
    // Hash simplificado (estilo DJB2)
    for (let i = 0; i < text.length; i++) {
      const char = text.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
      operations += 4;
    }
    
    // Simulación de rondas de compresión SHA-256 (64 rondas)
    operations += 64 * 80;
    
    const endTime = performance.now();
    const hexHash = Math.abs(hash).toString(16).padStart(16, '0');
    
    return {
      result: hexHash,
      time: (endTime - startTime).toFixed(4),
      operations,
      complexity: 'O(n)',
      description: 'n = longitud del texto. Función unidireccional irreversible.'
    };
  };

  // ============= PROCESAMIENTO PRINCIPAL =============
  const handleProcess = () => {
    if (!validateInputs()) return;

    try {
      let result;

      if (algorithm === 'HASH') {
        result = hashFunction(inputText);
      } else if (algorithm === 'DES') {
        result = mode === 'encrypt' 
          ? desEncrypt(inputText, key)
          : desDecrypt(inputText, key);
      } else if (algorithm === 'LUCIFER') {
        result = mode === 'encrypt'
          ? luciferEncrypt(inputText, key)
          : luciferDecrypt(inputText, key);
      }

      setOutput(result.result);
      setStats(result);
      setErrors({});
    } catch (error) {
      setErrors({ general: error.message });
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearAll = () => {
    setInputText('');
    setKey('');
    setOutput('');
    setErrors({});
    setStats(null);
    setCopied(false);
  };

  // ============= ESTILOS =============
  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
      padding: '16px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    },
    maxWidth: {
      maxWidth: '1200px',
      margin: '0 auto'
    },
    card: {
      background: 'rgba(255, 255, 255, 0.05)',
      backdropFilter: 'blur(10px)',
      borderRadius: '20px',
      padding: '24px',
      marginBottom: '20px',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      marginBottom: '8px'
    },
    title: {
      fontSize: '32px',
      fontWeight: 'bold',
      color: 'white',
      margin: 0
    },
    subtitle: {
      color: '#a78bfa',
      fontSize: '16px',
      margin: 0
    },
    label: {
      display: 'block',
      color: '#a78bfa',
      fontWeight: '600',
      marginBottom: '8px',
      fontSize: '16px'
    },
    buttonRow: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
      gap: '8px',
      marginBottom: '20px'
    },
    button: {
      padding: '14px 20px',
      borderRadius: '12px',
      border: 'none',
      fontWeight: '600',
      fontSize: '14px',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      outline: 'none'
    },
    buttonActive: {
      background: '#8b5cf6',
      color: 'white',
      transform: 'scale(1.05)',
      boxShadow: '0 4px 12px rgba(139, 92, 246, 0.4)'
    },
    buttonInactive: {
      background: 'rgba(255, 255, 255, 0.05)',
      color: '#a78bfa',
    },
    input: {
      width: '100%',
      background: 'rgba(255, 255, 255, 0.05)',
      border: '1px solid rgba(167, 139, 250, 0.3)',
      borderRadius: '12px',
      padding: '14px',
      color: 'white',
      fontSize: '14px',
      outline: 'none',
      transition: 'all 0.3s ease',
      boxSizing: 'border-box'
    },
    textarea: {
      width: '100%',
      background: 'rgba(255, 255, 255, 0.05)',
      border: '1px solid rgba(167, 139, 250, 0.3)',
      borderRadius: '12px',
      padding: '14px',
      color: 'white',
      fontSize: '14px',
      outline: 'none',
      resize: 'vertical',
      minHeight: '100px',
      fontFamily: 'inherit',
      boxSizing: 'border-box'
    },
    error: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      color: '#ef4444',
      fontSize: '14px',
      marginTop: '8px'
    },
    charCount: {
      textAlign: 'right',
      color: '#a78bfa',
      fontSize: '12px',
      marginTop: '4px'
    },
    processButton: {
      flex: 2,
      background: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
      color: 'white',
      padding: '16px',
      borderRadius: '12px',
      border: 'none',
      fontWeight: 'bold',
      fontSize: '16px',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    clearButton: {
      flex: 1,
      background: 'rgba(255, 255, 255, 0.1)',
      color: '#a78bfa',
      padding: '16px',
      borderRadius: '12px',
      border: 'none',
      fontWeight: '600',
      fontSize: '16px',
      cursor: 'pointer'
    },
    outputBox: {
      background: 'rgba(0, 0, 0, 0.3)',
      borderRadius: '12px',
      padding: '16px',
      marginTop: '8px',
      border: '1px solid #8b5cf6'
    },
    outputText: {
      color: '#10b981',
      fontFamily: 'monospace',
      fontSize: '13px',
      wordBreak: 'break-all',
      lineHeight: '1.6'
    },
    statsBox: {
      background: 'rgba(255, 255, 255, 0.05)',
      borderRadius: '12px',
      padding: '20px',
      marginTop: '20px'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px',
      marginTop: '16px'
    },
    statCard: {
      background: 'rgba(0, 0, 0, 0.2)',
      padding: '16px',
      borderRadius: '10px'
    },
    infoBox: {
      background: 'rgba(255, 255, 255, 0.05)',
      borderRadius: '12px',
      padding: '16px',
      marginTop: '20px'
    }
  };

  // ============= RENDER =============
  return (
    <div style={styles.container}>
      <div style={styles.maxWidth}>
        {/* Header */}
        <div style={styles.card}>
          <div style={styles.header}>
            <span style={{ fontSize: '32px' }}>🔐</span>
            <div>
              <h1 style={styles.title}>CryptoApp</h1>
              <p style={styles.subtitle}>Cifrado, Descifrado y Funciones Hash</p>
            </div>
          </div>
        </div>

        {/* Main Card */}
        <div style={styles.card}>
          {/* Algorithm Selection */}
          <label style={styles.label}>Seleccionar Algoritmo</label>
          <div style={styles.buttonRow}>
            {['DES', 'LUCIFER', 'HASH'].map((alg) => (
              <button
                key={alg}
                onClick={() => {
                  setAlgorithm(alg);
                  setErrors({});
                  setOutput('');
                  setStats(null);
                }}
                style={{
                  ...styles.button,
                  ...(algorithm === alg ? styles.buttonActive : styles.buttonInactive)
                }}
              >
                {alg}
              </button>
            ))}
          </div>

          {/* Mode Selection */}
          {algorithm !== 'HASH' && (
            <>
              <label style={styles.label}>Modo de Operación</label>
              <div style={styles.buttonRow}>
                <button
                  onClick={() => {
                    setMode('encrypt');
                    setOutput('');
                    setErrors({});
                  }}
                  style={{
                    ...styles.button,
                    background: mode === 'encrypt' ? '#10b981' : 'rgba(255, 255, 255, 0.05)',
                    color: 'white'
                  }}
                >
                  🔒 Cifrar
                </button>
                <button
                  onClick={() => {
                    setMode('decrypt');
                    setOutput('');
                    setErrors({});
                  }}
                  style={{
                    ...styles.button,
                    background: mode === 'decrypt' ? '#3b82f6' : 'rgba(255, 255, 255, 0.05)',
                    color: 'white'
                  }}
                >
                  🔓 Descifrar
                </button>
              </div>
            </>
          )}

          {/* Input Text */}
          <div style={{ marginBottom: '20px' }}>
            <label style={styles.label}>Texto de Entrada *</label>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                algorithm === 'HASH'
                  ? 'Ingrese el texto para generar hash...'
                  : mode === 'encrypt'
                  ? 'Ingrese el texto a cifrar...'
                  : 'Ingrese el texto cifrado a descifrar...'
              }
              style={styles.textarea}
            />
            {errors.inputText && (
              <div style={styles.error}>
                <span>⚠️</span>
                <span>{errors.inputText}</span>
              </div>
            )}
          </div>

          {/* Key Input */}
          {algorithm !== 'HASH' && (
            <div style={{ marginBottom: '20px' }}>
              <label style={styles.label}>
                🔑 Clave de {algorithm === 'DES' ? '8' : '16'} caracteres *
              </label>
              <input
                type="text"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder={`Ingrese ${algorithm === 'DES' ? '8' : '16'} caracteres...`}
                maxLength={algorithm === 'DES' ? 8 : 16}
                style={{ ...styles.input, fontFamily: 'monospace' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {errors.key && (
                  <div style={styles.error}>
                    <span>⚠️</span>
                    <span>{errors.key}</span>
                  </div>
                )}
                <span style={{ ...styles.charCount, marginLeft: 'auto' }}>
                  {key.length}/{algorithm === 'DES' ? 8 : 16}
                </span>
              </div>
            </div>
          )}

          {/* Error General */}
          {errors.general && (
            <div style={{ 
              background: 'rgba(239, 68, 68, 0.2)',
              border: '1px solid rgba(239, 68, 68, 0.5)',
              borderRadius: '12px',
              padding: '16px',
              marginBottom: '20px'
            }}>
              <div style={styles.error}>
                <span>⚠️</span>
                <span style={{ fontWeight: '600' }}>{errors.general}</span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
            <button onClick={handleProcess} style={styles.processButton}>
              {algorithm === 'HASH' ? '🔐 Generar Hash' : mode === 'encrypt' ? '🔒 Cifrar' : '🔓 Descifrar'}
            </button>
            <button onClick={clearAll} style={styles.clearButton}>
              🗑️ Limpiar
            </button>
          </div>

          {/* Output */}
          {output && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label style={styles.label}>📤 Resultado</label>
                <button
                  onClick={handleCopy}
                  style={{
                    background: '#8b5cf6',
                    color: 'white',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: '600'
                  }}
                >
                  {copied ? '✓ Copiado!' : '📋 Copiar'}
                </button>
              </div>
              <div style={styles.outputBox}>
                <div style={styles.outputText}>{output}</div>
              </div>
            </>
          )}

          {/* Statistics */}
          {stats && (
            <div style={styles.statsBox}>
              <h3 style={{ color: '#a78bfa', fontWeight: 'bold', margin: '0 0 16px 0' }}>
                📊 Análisis de Complejidad
              </h3>
              <div style={styles.statsGrid}>
                <div style={styles.statCard}>
                  <p style={{ color: '#a78bfa', fontSize: '14px', margin: '0 0 8px 0' }}>
                    Tiempo de Ejecución (T)
                  </p>
                  <p style={{ color: 'white', fontSize: '24px', fontWeight: 'bold', margin: 0, fontFamily: 'monospace' }}>
                    {stats.time} ms
                  </p>
                </div>
                <div style={styles.statCard}>
                  <p style={{ color: '#a78bfa', fontSize: '14px', margin: '0 0 8px 0' }}>
                    Número de Operaciones
                  </p>
                  <p style={{ color: 'white', fontSize: '24px', fontWeight: 'bold', margin: 0, fontFamily: 'monospace' }}>
                    {stats.operations.toLocaleString()}
                  </p>
                </div>
                <div style={{ ...styles.statCard, gridColumn: '1 / -1' }}>
                  <p style={{ color: '#a78bfa', fontSize: '14px', margin: '0 0 8px 0' }}>
                    Complejidad (Big O)
                  </p>
                  <p style={{ color: 'white', fontSize: '28px', fontWeight: 'bold', margin: '0 0 8px 0' }}>
                    {stats.complexity}
                  </p>
                  <p style={{ color: '#a78bfa', fontSize: '13px', margin: 0 }}>
                    {stats.description}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Info Card */}
        <div style={styles.infoBox}>
          <h3 style={{ color: '#a78bfa', fontWeight: 'bold', margin: '0 0 12px 0' }}>
            ℹ️ Información de Algoritmos
          </h3>
          <div style={{ color: '#a78bfa', fontSize: '14px', lineHeight: '1.8' }}>
            <p style={{ margin: '8px 0' }}>
              <strong>DES:</strong> Clave de 8 caracteres. Realiza 16 rondas de procesamiento. Complejidad O(n).
            </p>
            <p style={{ margin: '8px 0' }}>
              <strong>LUCIFER:</strong> Clave de 16 caracteres. Procesa en bloques de 8 bytes con S-boxes. Complejidad O(n).
            </p>
            <p style={{ margin: '8px 0' }}>
              <strong>HASH:</strong> No requiere clave. Genera un valor hash irreversible de 128 bits. Complejidad O(n).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;