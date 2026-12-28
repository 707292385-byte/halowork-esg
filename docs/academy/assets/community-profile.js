'use strict';

window.HaloCommunityProfile = function ({ embedded, pageHref, reportPageHref }) {
  const services = {
    "project": {
      "detail": "从项目启动到报告交付，可以一起完成以下工作。",
      "items": [
        "对照披露标准，识别重要议题和信息缺口",
        "编制报告框架、资料清单和项目计划，撰写报告并核对数据和引用依据",
        "分析评级结果，梳理管理和披露方面的改进建议"
      ]
    },
    "ai-practice": {
      "detail": "选一项你平时经常做的工作，一起练习怎么用 AI 做得更快、更稳。",
      "items": [
        "选择适合的 AI 工具，明确任务、资料来源和交付格式",
        "练习用 AI 检索和整理资料、生成初稿，回到原文核实关键数据",
        "把常用步骤整理成能反复使用的指令，搭建自己的智能体"
      ]
    },
    "enterprise": {
      "detail": "结合企业现有的业务流程和工作习惯，寻找适合引入 AI 的工作环节，帮助团队减少重复劳动，提高工作效率，让专业经验和工作方法能够持续积累和复用。",
      "items": [
        ["业务场景梳理","分析现有工作流程，识别适合 AI 辅助或自动化的工作环节。"],
        ["企业知识库建设","整理企业制度、业务资料、历史成果与专业知识。"],
        ["智能体与技能定制","将企业的专业经验、操作规范和工作方法转化为可重复使用的 AI 能力。"],
        ["工作流程自动化","打通资料收集、信息整理、分析处理和成果制作等工作环节。"],
        ["团队培训与使用辅导","结合实际业务开展培训、试用和持续优化。"]
      ]
    },
    "business": {
      "detail": "面向企业、专业机构和内容创作者，讨论合作主题、受众和形式。",
      "items": [
        "共创专题文章、行业案例与实务课程",
        "策划企业培训或主题分享",
        "体验产品，交流在项目中的应用与改进建议"
      ]
    }
  };
  const service = document.querySelector('#service');
  document.body.classList.toggle('embed',embedded);
  document.querySelectorAll('[data-page]').forEach(link=>{
    const url = new URL(link.getAttribute('href'), location.href);
    const page = url.pathname.split('/').pop();
    link.href = page === 'reports.html' ? reportPageHref() : pageHref(page, Object.fromEntries(url.searchParams));
  });
  for (const card of document.querySelectorAll('[data-service]')){
    const info=services[card.dataset.service];
    card.addEventListener('click',()=>{
      service.querySelector('.scene').replaceWith(card.querySelector('.scene').cloneNode(true));
      service.className=card.dataset.service;
      service.querySelector('h2').textContent=card.querySelector('.name').textContent;
      service.querySelector('p').textContent=info.detail;
      service.querySelector('ul').replaceChildren(...info.items.map(item=>{
        const li=document.createElement('li');
        if (Array.isArray(item)) {
          const title=document.createElement('strong');
          title.textContent=item[0];
          li.append(title,item[1]);
        } else {
          li.textContent=item;
        }
        return li;
      }));
      service.showModal();
      service.scrollTop=0;
      service.querySelector('.sheet').scrollTop=0;
    });
  }
  service.querySelector('.dismiss').addEventListener('click',()=>service.close());
};
