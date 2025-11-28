import React, { useEffect, useState } from 'react';
import * as SDK from 'azure-devops-extension-sdk';
import { IWorkItemFormService } from 'azure-devops-extension-api/WorkItemTracking';

type Prop = { field: { displayName: string; referenceName: string; fieldType: string; description?: string } };

const FieldGroup: React.FC<Prop> = ({ field }) => {
  const [value, setValue] = useState<string>('');

  useEffect(() => {
    async function fetchFieldValue() {
      try {
        await SDK.ready();
        const formService = await SDK.getService<IWorkItemFormService>('ms.vss-work-web.work-item-form-service');
        console.log(`AiSys_2 FieldGroup: Getting value for field "${field.referenceName}"...`);
        const fieldValue = await formService.getFieldValue(field.referenceName);
        setValue(fieldValue as string ?? '');
        console.log(`AiSys_2 FieldGroup: Value for "${field.referenceName}" is "${fieldValue}".`);
      } catch (e: any) {
        // Este erro é esperado se o campo ainda não existir no processo.
        console.warn(`AiSys_2 FieldGroup: Field "${field.referenceName}" not available or failed to load.`, e);
      }
    }

    fetchFieldValue();
  }, [field.referenceName]);

  const onChange = async (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newVal = e.target.value;
    setValue(newVal);
    try {
      const formService = await SDK.getService<IWorkItemFormService>('ms.vss-work-web.work-item-form-service');
      await formService.setFieldValue(field.referenceName, newVal);
    } catch (err) {
      console.error(`AiSys_2 FieldGroup: Failed to set value for field "${field.referenceName}".`, err);
    }
  };

  return (
    <div className="section">
      <div className="label">{field.displayName}</div>
      <textarea className="textarea" value={value} onChange={onChange} placeholder={field.description}></textarea>
    </div>
  );
};

export default FieldGroup;
