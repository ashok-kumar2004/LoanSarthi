import { Router } from 'express';

const router = Router();

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  // Dummy authentication
  if (email === 'admin@loansarthi.ai' && password === 'admin') {
    res.json({ token: 'dummy-token', user: { email } });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

export default router;
