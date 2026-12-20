import Text from '@/components/ui/atoms/Text/Text';
import Flex from '@/components/ui/Flex';
import { css } from '@emotion/react';
import { Camera, Plus, X } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import styled from '@emotion/styled';
import Button from '@/components/ui/atoms/Button/Button';
import { colors } from '@/styles/colors';
import { toast } from '@/components/toast/toast';

type ActivityPhotosProps = {
  existingPhotos: string[];
  newFiles: File[];
  onAdd: (photos: File[]) => void;
  onRemove: (photo: File | string) => void;
};

export default function ActivityPhotos({ existingPhotos, newFiles, onAdd, onRemove }: ActivityPhotosProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const openFileInput = () => {
    inputRef.current?.click();
  };

  const handleFileAdd = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files ? Array.from(event.target.files) : [];

    if (existingPhotos.length + newFiles.length + selectedFiles.length > 5) {
      toast.warning('사진은 최대 5장까지 등록할 수 있습니다.');
      return;
    }

    onAdd(selectedFiles);
    event.target.value = '';
  };

  const handleFileRemove = (index: number) => {
    onRemove([...existingPhotos, ...newFiles][index]);
  };

  return (
    <Flex $dir="col" $gap="lg">
      <Flex $align="center" $gap="sm">
        <Camera />
        <div>
          <Text>사진 추가</Text>
          <Text $size="sm" $color="secondary">
            (선택 사항)
          </Text>
        </div>

        <input ref={inputRef} type="file" accept="image/png, image/jpeg" multiple hidden onChange={handleFileAdd} />
      </Flex>

      <Flex $wrap="wrap" $gap="md">
        <AddPhotoButton type="button" onClick={openFileInput}>
          <Plus
            css={(theme) => css`
              color: ${theme.colors.text.accent};
            `}
          />
        </AddPhotoButton>

        {[...existingPhotos, ...newFiles].map((photo, index) => (
          <PhotoPreview
            key={typeof photo === 'string' ? photo : `${photo.name}-${photo.lastModified}`}
            photo={photo}
            onRemove={() => handleFileRemove(index)}
          />
        ))}
      </Flex>
    </Flex>
  );
}

function PhotoPreview({ photo, onRemove }: { photo: File | string; onRemove: () => void }) {
  const [url, setUrl] = useState<string>();

  useEffect(() => {
    if (typeof photo === 'string') {
      setUrl(photo);
      return;
    }

    const objectUrl = URL.createObjectURL(photo);
    setUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [photo]);

  if (!url) return null;

  return (
    <PhotoWrapper>
      <PhotoBox>
        <PhotoImage src={url} alt="" />
      </PhotoBox>

      <Button
        type="button"
        onClick={onRemove}
        variant="error"
        size="icon-sm"
        rounded="full"
        css={css`
          position: absolute;
          top: -8px;
          right: -8px;
        `}
      >
        <X />
      </Button>
    </PhotoWrapper>
  );
}

const PhotoWrapper = styled.div`
  position: relative;
`;

const PhotoBox = styled.div`
  width: 120px;
  height: 100px;
  border-radius: ${({ theme }) => theme.radius.md};
  overflow: hidden;
`;

const PhotoImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const AddPhotoButton = styled.button`
  display: flex;
  justify-content: center;
  align-items: center;
  border: 1px dashed ${({ theme }) => theme.colors.text.accent};
  width: 120px;
  height: 100px;
  background-color: ${colors.blue100};
  border-radius: ${({ theme }) => theme.radius.md};
`;
