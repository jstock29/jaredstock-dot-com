import React, { useState } from 'react';
import { auth } from '../../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Container, TextField, Button, Typography, Box, Paper } from '@mui/material';
import { ADMIN_HEADING } from './adminStyle';

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      onLogin();
    } catch (err) {
      setError('Failed to log in');
    }
  };

  return (
    <Container component="main" maxWidth="xs" sx={{ px: { xs: 1.5, sm: 3 } }}>
      <Paper variant="outlined" sx={{ mt: { xs: 6, sm: 10 }, p: { xs: 2.5, sm: 3 }, borderRadius: 2 }}>
        <Typography component="h1" variant="h5" sx={{ ...ADMIN_HEADING, textAlign: 'center' }}>admin login</Typography>
        <Box component="form" onSubmit={handleLogin} sx={{ mt: 1 }}>
          <TextField margin="normal" required fullWidth label="Email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
          <TextField margin="normal" required fullWidth label="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <Typography color="error">{error}</Typography>}
          <Button type="submit" fullWidth variant="contained" sx={{ mt: 3 }}>Login</Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default Login;
