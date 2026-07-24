import { Request, Response } from 'express';
import { generateReport } from '../services/report.service';

export const generateReportController = async (req: Request, res: Response) => {
  try {
    const { gender, age, stylePreference, description } = req.body;
    const file = req.file;

    if (!gender || !age) {
      return res.status(400).json({ error: '请提供性别和年龄信息' });
    }

    const report = generateReport({
      gender,
      age: parseInt(age),
      stylePreference: stylePreference ? (typeof stylePreference === 'string' ? JSON.parse(stylePreference) : stylePreference) : [],
      description,
      imagePath: file?.filename || '',
    });

    res.json({ success: true, data: report });
  } catch (error: any) {
    console.error('生成报告失败:', error);
    res.status(500).json({ error: error.message || '生成报告失败' });
  }
};
