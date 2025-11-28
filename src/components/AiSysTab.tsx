import React, { useEffect, useState } from 'react';
import * as SDK from 'azure-devops-extension-sdk';
import { IWorkItemFormService } from 'azure-devops-extension-api/WorkItemTracking';
import fieldConfig from '../utils/fieldConfig';
import FieldGroup from './FieldGroup';

const AiSysTab: React.FC = () => {
  const [workItemType, setWorkItemType] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    async function init() {
      try {
        console.log("AiSys_2 Tab: Initializing SDK...");
        await SDK.init();
        await SDK.ready();
        console.log("AiSys_2 Tab: SDK Ready. Getting form service...");
        const formService = await SDK.getService<IWorkItemFormService>('ms.vss-work-web.work-item-form-service');
        console.log("AiSys_2 Tab: Getting work item type...");
        const typeName = await formService.getFieldValue("System.WorkItemType") as string;
        setWorkItemType(typeName || '');
        console.log(`AiSys_2 Tab: Work item type is "${typeName}".`);
      } catch (e: any) {
        console.error("AiSys_2 Tab: CRITICAL_ERROR in init:", e);
        setError(`Failed to initialize tab. Details: ${e.message || 'Unknown error'}. Check browser console (F12) for more info.`);
      }
    }
    init();
  }, []);

  if (error) {
    return <div className="root error-message">{error}</div>;
  }

  const w = fieldConfig.workItemTypes.find(x => x.name.toLowerCase() === workItemType.toLowerCase());
  const fields = w?.fields ?? [];

  return (
    <div className="root">
      <div className="header">
        <h2>AiSys Assistant — {workItemType || 'Work Item'}</h2>
      </div>
      {fields.map(f => (
        <FieldGroup key={f.referenceName} field={f} />
      ))}

      {fields.length === 0 && (
        <div className="section">Nenhum campo configurado para este tipo de Work Item ({workItemType}).</div>
      )}
    </div>
  );
};

export default AiSysTab;
