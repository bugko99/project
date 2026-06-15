import { Project, Report, User } from '../model/index.js';

const seedProjects = async () => {
  try {
    // Check if projects already exist
    const existingProjects = await Project.count();
    if (existingProjects > 0) {
      console.log('⚠️  Projects already exist, skipping seeding');
      return;
    }

    // Get users for assigning to projects
    const researchers = await User.findAll({ where: { role: 'Researcher' } });
    const experts = await User.findAll({ where: { role: 'Expert' } });

    if (researchers.length === 0 || experts.length === 0) {
      console.log('⚠️  No researchers or experts found, skipping project seeding');
      return;
    }

    // Create sample projects
    const projects = await Project.bulkCreate([
      {
        project_name: 'โครงการวิจัยพัฒนาระบบ AI สำหรับการเกษตร',
        description: 'พัฒนาระบบปัญญาประดิษฐ์เพื่อช่วยเกษตรกรในการวินิจฉัยโรคพืช',
        funding_source: 'สำนักงานคณะกรรมการวิจัยแห่งชาติ',
        funding_type: 'SF',
        budget: 500000.00,
        status: 'in_progress',
        researcher_id: researchers[0].user_id,
        expert_id: experts[0].user_id,
      },
      {
        project_name: 'โครงการศึกษาผลกระทบของการเปลี่ยนแปลงสภาพภูมิอากาศ',
        description: 'วิจัยผลกระทบของภาวะโลกร้อนต่อระบบนิเวศทางทะเล',
        funding_source: 'กองทุนส่งเสริมวิทยาศาสตร์และเทคโนโลยี',
        funding_type: 'FF',
        budget: 750000.00,
        status: 'approved',
        researcher_id: researchers[0].user_id,
        expert_id: experts[1] ? experts[1].user_id : experts[0].user_id,
      },
      {
        project_name: 'โครงการพัฒนาวัคซีนป้องกันโรคอุบัติใหม่',
        description: 'วิจัยและพัฒนาวัคซีนชนิดใหม่สำหรับโรคติดเชื้อไวรัส',
        funding_source: 'สำนักงานพัฒนาวิทยาศาสตร์และเทคโนโลยีแห่งชาติ',
        funding_type: 'SF',
        budget: 1200000.00,
        status: 'in_progress',
        researcher_id: researchers[1] ? researchers[1].user_id : researchers[0].user_id,
        expert_id: experts[0].user_id,
      },
      {
        project_name: 'โครงการพัฒนาพลังงานหมุนเวียน',
        description: 'ศึกษาและพัฒนาแผงโซล่าเซลล์ประสิทธิภาพสูง',
        funding_source: 'กระทรวงพลังงาน',
        funding_type: 'FF',
        budget: 900000.00,
        status: 'completed',
        researcher_id: researchers[1] ? researchers[1].user_id : researchers[0].user_id,
        expert_id: experts[1] ? experts[1].user_id : experts[0].user_id,
      },
      {
        project_name: 'โครงการวิจัยระบบการศึกษาออนไลน์',
        description: 'พัฒนาแพลตฟอร์มการเรียนรู้ออนไลน์แบบปรับเหมาะ',
        funding_source: 'กระทรวงการอุดมศึกษา',
        funding_type: 'SF',
        budget: 600000.00,
        status: 'pending',
        researcher_id: researchers[2] ? researchers[2].user_id : researchers[0].user_id,
        expert_id: experts[0].user_id,
      },
    ]);

    // Create sample reports for some projects
    await Report.bulkCreate([
      {
        project_id: projects[0].project_id,
        researcher_id: researchers[0].user_id,
        period: '6',
        status: 'submitted',
        submitted_date: new Date('2025-06-15'),
        file_path: '/uploads/reports/report_project1_6months.pdf',
      },
      {
        project_id: projects[1].project_id,
        researcher_id: researchers[0].user_id,
        period: '6',
        status: 'submitted',
        submitted_date: new Date('2025-07-10'),
        file_path: '/uploads/reports/report_project2_6months.pdf',
      },
      {
        project_id: projects[2].project_id,
        researcher_id: researchers[1] ? researchers[1].user_id : researchers[0].user_id,
        period: '6',
        status: 'submitted',
        submitted_date: new Date('2025-08-20'),
        file_path: '/uploads/reports/report_project3_6months.pdf',
      },
      {
        project_id: projects[3].project_id,
        researcher_id: researchers[1] ? researchers[1].user_id : researchers[0].user_id,
        period: '12',
        status: 'submitted',
        submitted_date: new Date('2025-01-15'),
        file_path: '/uploads/reports/report_project4_12months.pdf',
      },
    ]);

    console.log('✅ Projects and Reports seeded successfully');
    console.log(`   - Created ${projects.length} projects`);
    console.log(`   - Created 5 reports`);
  } catch (error) {
    console.error('❌ Error seeding projects:', error);
    throw error;
  }
};

export default seedProjects;
