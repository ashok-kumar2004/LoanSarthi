import { Router } from 'express';

const router = Router();

router.get('/notifications', (req, res) => {
  res.json({
    status: 'success',
    data: [
      { id: 1, title: 'Welcome to LoanSarthi', message: 'Your AI agent is ready to assist you.', read: false, createdAt: new Date() },
      { id: 2, title: 'Rates Updated', message: 'Live market rates have been synchronized.', read: true, createdAt: new Date() }
    ]
  });
});

router.get('/kyc', (req, res) => {
  res.json({
    status: 'success',
    data: {
      kycStatus: 'Verified',
      name: 'Ashok Kumar',
      pan: 'ABCDE1234F',
      aadhaarLast4: '9876',
      address: '123 Tech Park, Cyber City, Gurugram, Haryana - 122002',
      lastUpdated: new Date()
    }
  });
});

router.get('/bank-sync', (req, res) => {
  res.json({
    status: 'success',
    data: {
      bankName: 'HDFC Bank',
      averageMonthlySalary: 65000,
      existingMonthlyEmi: 12000,
      creditScore: 785
    }
  });
});

export default router;
