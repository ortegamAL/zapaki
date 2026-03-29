'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';

export default function SignupPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSignup = async () => {
    setLoading(true);
    setErrorMsg('');

    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setSuccess(true);
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Criar conta</h1>
        <p className={styles.subtitle}>
          Comece a organizar seus clientes e vender com mais clareza.
        </p>

        {success ? (
          <div className={styles.successBox}>
            <span className={styles.success}>
              Conta criada com sucesso. Agora faça login para entrar no painel.
            </span>

            <button
              className={styles.primaryButton}
              onClick={() => router.push('/login')}
            >
              Ir para login
            </button>
          </div>
        ) : (
          <div className={styles.form}>
            <input
              className={styles.input}
              placeholder="Seu email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              className={styles.input}
              placeholder="Sua senha"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {errorMsg && <span className={styles.error}>{errorMsg}</span>}

            <button
              className={styles.primaryButton}
              onClick={handleSignup}
              disabled={loading}
            >
              {loading ? 'Criando...' : 'Criar conta'}
            </button>

            <button
              className={styles.linkButton}
              onClick={() => router.push('/login')}
            >
              Já tenho conta
            </button>
          </div>
        )}
      </div>
    </div>
  );
}