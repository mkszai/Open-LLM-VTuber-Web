import { useState } from 'react';
import { VRMComponent } from '../components/canvas/vrm';
import { Button } from '../components/ui/button';

export function VRMTestPage() {
  const [currentModel, setCurrentModel] = useState('/models/sample.vrm');
  
  // 示例VRM模型选项，你可以替换为实际的芙宁娜模型路径
  const modelOptions = [
    { name: 'Sample Model', path: '/models/sample.vrm' },
    { name: 'Furina Default', path: '/models/furina.vrm' },
  ];

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100vh', 
      backgroundColor: '#f0f0f0' 
    }}>
      <div style={{ 
        padding: '20px', 
        backgroundColor: 'white', 
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)' 
      }}>
        <h1>VRM模型展示测试</h1>
        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          {modelOptions.map((option) => (
            <Button
              key={option.path}
              variant={currentModel === option.path ? 'primary' : 'secondary'}
              onClick={() => setCurrentModel(option.path)}
            >
              {option.name}
            </Button>
          ))}
        </div>
      </div>
      
      <div style={{ flex: 1, position: 'relative' }}>
        <VRMComponent modelPath={currentModel} />
      </div>
    </div>
  );
}